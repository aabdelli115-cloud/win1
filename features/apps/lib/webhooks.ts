import "server-only";

import { createHmac } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import {
  decryptSecret,
  encryptSecret,
} from "@/infrastructure/integrations/encryption";
import type { MarketplaceWebhookEvent } from "@/features/apps/lib/types";

type Client = SupabaseClient<Database>;

const RETRY_DELAYS_MS = [60_000, 300_000, 900_000, 3_600_000, 14_400_000];

export function signWebhookPayload(secret: string, payload: string, timestamp: number): string {
  const signedPayload = `${timestamp}.${payload}`;
  return createHmac("sha256", secret).update(signedPayload).digest("hex");
}

export async function dispatchAppWebhook(
  supabase: Client,
  params: {
    storeId: string;
    installationId: string;
    eventType: MarketplaceWebhookEvent;
    payload: Record<string, unknown>;
  },
) {
  const { data: webhooks } = await supabase
    .from("store_app_webhooks")
    .select("*")
    .eq("installation_id", params.installationId)
    .eq("enabled", true);

  const matching = (webhooks ?? []).filter(
    (w) => w.event_types.length === 0 || w.event_types.includes(params.eventType),
  );

  for (const webhook of matching) {
    const secret = decryptSecret(webhook.secret_encrypted);
    const timestamp = Math.floor(Date.now() / 1000);
    const body = JSON.stringify({
      event: params.eventType,
      store_id: params.storeId,
      installation_id: params.installationId,
      timestamp,
      data: params.payload,
    });
    const signature = signWebhookPayload(secret, body, timestamp);

    const { data: delivery } = await supabase
      .from("store_app_webhook_deliveries")
      .insert({
        webhook_id: webhook.id,
        store_id: params.storeId,
        installation_id: params.installationId,
        event_type: params.eventType,
        status: "pending",
        request_payload: JSON.parse(body),
      })
      .select("id")
      .single();

    try {
      const response = await fetch(webhook.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-WinMax-Signature": signature,
          "X-WinMax-Timestamp": String(timestamp),
          "X-WinMax-Event": params.eventType,
        },
        body,
        signal: AbortSignal.timeout(15_000),
      });

      const responseBody = await response.text().catch(() => "");

      await supabase
        .from("store_app_webhook_deliveries")
        .update({
          status: response.ok ? "success" : "failed",
          response_status: response.status,
          response_body: responseBody.slice(0, 4000),
          attempt_count: 1,
          completed_at: response.ok ? new Date().toISOString() : null,
          next_retry_at: response.ok
            ? null
            : new Date(Date.now() + RETRY_DELAYS_MS[0]).toISOString(),
          error_message: response.ok ? null : `HTTP ${response.status}`,
        })
        .eq("id", delivery!.id);

      await supabase
        .from("store_app_webhooks")
        .update({ last_triggered_at: new Date().toISOString() })
        .eq("id", webhook.id);
    } catch (error) {
      await supabase
        .from("store_app_webhook_deliveries")
        .update({
          status: "retrying",
          attempt_count: 1,
          error_message: error instanceof Error ? error.message : "Delivery failed",
          next_retry_at: new Date(Date.now() + RETRY_DELAYS_MS[0]).toISOString(),
        })
        .eq("id", delivery!.id);
    }
  }
}

export async function retryFailedWebhookDeliveries(supabase: Client) {
  const now = new Date().toISOString();

  const { data: deliveries } = await supabase
    .from("store_app_webhook_deliveries")
    .select("*")
    .in("status", ["failed", "retrying"])
    .lte("next_retry_at", now)
    .lt("attempt_count", 5)
    .limit(50);

  for (const delivery of deliveries ?? []) {
    const { data: webhook } = await supabase
      .from("store_app_webhooks")
      .select("*")
      .eq("id", delivery.webhook_id)
      .maybeSingle();

    if (!webhook?.enabled) {
      continue;
    }

    const secret = decryptSecret(webhook.secret_encrypted);
    const body = JSON.stringify(delivery.request_payload);
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signWebhookPayload(secret, body, timestamp);
    const attempt = delivery.attempt_count + 1;

    try {
      const response = await fetch(webhook.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-WinMax-Signature": signature,
          "X-WinMax-Timestamp": String(timestamp),
          "X-WinMax-Event": delivery.event_type,
        },
        body,
        signal: AbortSignal.timeout(15_000),
      });

      const responseBody = await response.text().catch(() => "");

      await supabase
        .from("store_app_webhook_deliveries")
        .update({
          status: response.ok ? "success" : attempt >= delivery.max_attempts ? "failed" : "retrying",
          response_status: response.status,
          response_body: responseBody.slice(0, 4000),
          attempt_count: attempt,
          completed_at: response.ok ? new Date().toISOString() : null,
          next_retry_at: response.ok
            ? null
            : new Date(
                Date.now() + (RETRY_DELAYS_MS[attempt - 1] ?? RETRY_DELAYS_MS.at(-1)!),
              ).toISOString(),
          error_message: response.ok ? null : `HTTP ${response.status}`,
        })
        .eq("id", delivery.id);
    } catch (error) {
      await supabase
        .from("store_app_webhook_deliveries")
        .update({
          status: attempt >= delivery.max_attempts ? "failed" : "retrying",
          attempt_count: attempt,
          error_message: error instanceof Error ? error.message : "Retry failed",
          next_retry_at:
            attempt >= delivery.max_attempts
              ? null
              : new Date(
                  Date.now() + (RETRY_DELAYS_MS[attempt - 1] ?? RETRY_DELAYS_MS.at(-1)!),
                ).toISOString(),
        })
        .eq("id", delivery.id);
    }
  }
}

export { encryptSecret };
