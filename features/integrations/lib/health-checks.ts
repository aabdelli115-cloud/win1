import "server-only";

import type {
  IntegrationConfig,
  IntegrationHealthStatus,
  IntegrationProvider,
} from "@/features/integrations/lib/types";
import { getIntegrationDefinition } from "@/features/integrations/lib/catalog";

export type ValidationContext = {
  provider: IntegrationProvider;
  config: IntegrationConfig;
  secrets: Record<string, string>;
};

export type ValidationResult = {
  healthy: IntegrationHealthStatus;
  error?: string;
};

function requireConfigField(
  config: IntegrationConfig,
  key: string,
  label: string,
): string | null {
  const value = config[key];
  if (typeof value !== "string" || value.trim().length === 0) {
    return `${label} is required`;
  }
  return null;
}

function requireSecret(
  secrets: Record<string, string>,
  key: string,
  label: string,
): string | null {
  if (!secrets[key]?.trim()) {
    return `${label} is required`;
  }
  return null;
}

function validateGa4MeasurementId(id: string): boolean {
  return /^G-[A-Z0-9]+$/.test(id);
}

function validateGtmContainerId(id: string): boolean {
  return /^GTM-[A-Z0-9]+$/.test(id);
}

function validateMetaPixelId(id: string): boolean {
  return /^\d{10,20}$/.test(id);
}

export function validateIntegrationConnection(
  ctx: ValidationContext,
): ValidationResult {
  const definition = getIntegrationDefinition(ctx.provider);

  if (!definition) {
    return { healthy: "unhealthy", error: "Unknown provider" };
  }

  for (const field of definition.configFields) {
    if (!field.required) continue;
    const error = requireConfigField(ctx.config, field.key, field.key);
    if (error) {
      return { healthy: "unhealthy", error };
    }
  }

  for (const field of definition.secretFields) {
    if (!field.required) continue;
    const error = requireSecret(ctx.secrets, field.key, field.key);
    if (error) {
      return { healthy: "unhealthy", error };
    }
  }

  switch (ctx.provider) {
    case "google_analytics_4": {
      const measurementId = String(ctx.config.measurementId ?? "");
      if (!validateGa4MeasurementId(measurementId)) {
        return {
          healthy: "unhealthy",
          error: "Invalid GA4 measurement ID format (expected G-XXXXXXXX)",
        };
      }
      break;
    }
    case "google_tag_manager": {
      const containerId = String(ctx.config.containerId ?? "");
      if (!validateGtmContainerId(containerId)) {
        return {
          healthy: "unhealthy",
          error: "Invalid GTM container ID format (expected GTM-XXXXXXX)",
        };
      }
      break;
    }
    case "meta_pixel":
    case "meta_conversions_api": {
      const pixelId = String(ctx.config.pixelId ?? "");
      if (!validateMetaPixelId(pixelId)) {
        return {
          healthy: "unhealthy",
          error: "Invalid Meta Pixel ID format",
        };
      }
      break;
    }
    case "email_smtp": {
      const port = Number(ctx.config.port);
      if (!Number.isFinite(port) || port < 1 || port > 65535) {
        return { healthy: "unhealthy", error: "Invalid SMTP port" };
      }
      break;
    }
    default:
      break;
  }

  return { healthy: "healthy" };
}

export async function testIntegrationConnection(
  ctx: ValidationContext,
): Promise<ValidationResult> {
  const base = validateIntegrationConnection(ctx);
  if (base.healthy === "unhealthy") {
    return base;
  }

  switch (ctx.provider) {
    case "email_resend":
    case "email_sendgrid":
    case "email_mailgun": {
      if (!ctx.secrets.apiKey?.trim()) {
        return { healthy: "degraded", error: "API key not configured" };
      }
      return { healthy: "healthy" };
    }
    case "google_sheets": {
      if (!ctx.secrets.accessToken?.trim()) {
        return { healthy: "degraded", error: "Access token not configured" };
      }
      if (!String(ctx.config.spreadsheetId ?? "").trim()) {
        return { healthy: "degraded", error: "Spreadsheet ID not configured" };
      }
      return { healthy: "healthy" };
    }
    default:
      return { healthy: "healthy" };
  }
}
