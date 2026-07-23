import "server-only";

import type { AiProviderId } from "./types";

export type AiProviderConfig = {
  apiKey: string;
  baseUrl: string;
  textModel: string;
  imageModel: string | null;
  timeoutMs: number;
};

const DEFAULT_TIMEOUT_MS = 60_000;

function env(name: string): string | undefined {
  return process.env[name]?.trim() || undefined;
}

function timeoutMs(): number {
  const parsed = Number(env("AI_REQUEST_TIMEOUT_MS"));
  return Number.isFinite(parsed) && parsed >= 1_000
    ? parsed
    : DEFAULT_TIMEOUT_MS;
}

export function getAiProviderConfig(
  provider: AiProviderId,
): AiProviderConfig | null {
  const commonTimeout = timeoutMs();

  switch (provider) {
    case "openai": {
      const apiKey = env("OPENAI_API_KEY");
      if (!apiKey) return null;
      return {
        apiKey,
        baseUrl: env("OPENAI_BASE_URL") ?? "https://api.openai.com/v1",
        textModel: env("OPENAI_TEXT_MODEL") ?? "gpt-5-mini",
        imageModel: env("OPENAI_IMAGE_MODEL") ?? "gpt-image-1",
        timeoutMs: commonTimeout,
      };
    }
    case "anthropic": {
      const apiKey = env("ANTHROPIC_API_KEY");
      if (!apiKey) return null;
      return {
        apiKey,
        baseUrl: env("ANTHROPIC_BASE_URL") ?? "https://api.anthropic.com/v1",
        textModel: env("ANTHROPIC_TEXT_MODEL") ?? "claude-sonnet-4-5",
        imageModel: null,
        timeoutMs: commonTimeout,
      };
    }
    case "google": {
      const apiKey = env("GOOGLE_AI_API_KEY");
      if (!apiKey) return null;
      return {
        apiKey,
        baseUrl:
          env("GOOGLE_AI_BASE_URL") ??
          "https://generativelanguage.googleapis.com/v1beta",
        textModel: env("GOOGLE_AI_TEXT_MODEL") ?? "gemini-2.5-flash",
        imageModel: env("GOOGLE_AI_IMAGE_MODEL") ?? "gemini-2.5-flash-image",
        timeoutMs: commonTimeout,
      };
    }
  }
}

export function getDefaultAiProvider(): AiProviderId {
  const configured = env("AI_DEFAULT_PROVIDER");
  if (
    configured === "openai" ||
    configured === "anthropic" ||
    configured === "google"
  ) {
    return configured;
  }

  if (getAiProviderConfig("openai")) return "openai";
  if (getAiProviderConfig("anthropic")) return "anthropic";
  if (getAiProviderConfig("google")) return "google";
  return "openai";
}

export function isAiProviderConfigured(provider: AiProviderId): boolean {
  return getAiProviderConfig(provider) !== null;
}
