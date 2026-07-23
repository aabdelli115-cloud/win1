"use server";

import type { Database, Json } from "@/infrastructure/supabase/database.types";
import {
  encryptSecret,
  generateWebhookSecret,
  hashSecret,
} from "@/infrastructure/integrations/encryption";
import type {
  CreateWebhookInput,
  IntegrationActionResult,
} from "@/features/integrations/lib/types";
import {
  getOwnedStoreContext,
  revalidateIntegrationsPaths,
  writeIntegrationLog,
} from "@/features/integrations/lib/store-context";

function isEncryptionAvailable(): boolean {
  const key = process.env.INTEGRATIONS_ENCRYPTION_KEY?.trim();
  return Boolean(key && key.length >= 32);
}

export async function createWebhookAction(
  input: CreateWebhookInput,
): Promise<IntegrationActionResult<{ id: string; secret: string }>> {
  if (!input.name.trim()) {
    return { success: false, error: "validation_failed" };
  }

  if (input.direction === "outgoing" && !input.url?.trim()) {
    return { success: false, error: "validation_failed" };
  }

  if (!isEncryptionAvailable()) {
    return { success: false, error: "encryption_unavailable" };
  }

  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const secret = generateWebhookSecret();
  const endpointPath =
    input.direction === "incoming"
      ? `/api/webhooks/${ctx.store.id}/${crypto.randomUUID()}`
      : null;

  const { data, error } = await ctx.supabase
    .from("integration_webhooks")
    .insert({
      store_id: ctx.store.id,
      direction: input.direction,
      name: input.name.trim(),
      url: input.url?.trim() ?? null,
      endpoint_path: endpointPath,
      secret_hash: hashSecret(secret),
      secret_encrypted: encryptSecret(secret),
      headers: (input.headers ?? {}) as Json,
      enabled: input.enabled ?? true,
      event_types: input.eventTypes ?? [],
    })
    .select("id")
    .single();

  if (error || !data) {
    return { success: false, error: "save_failed" };
  }

  await writeIntegrationLog(ctx.supabase, {
    storeId: ctx.store.id,
    logType: "webhook",
    level: "info",
    message: `Webhook "${input.name}" created`,
    metadata: { webhookId: data.id, direction: input.direction },
  });

  revalidateIntegrationsPaths();
  return { success: true, data: { id: data.id, secret } };
}

export async function updateWebhookAction(
  id: string,
  input: Partial<CreateWebhookInput>,
): Promise<IntegrationActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const patch: Database["public"]["Tables"]["integration_webhooks"]["Update"] = {};
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.url !== undefined) patch.url = input.url.trim() || null;
  if (input.headers !== undefined) patch.headers = input.headers as Json;
  if (input.eventTypes !== undefined) patch.event_types = input.eventTypes;
  if (input.enabled !== undefined) patch.enabled = input.enabled;

  const { error } = await ctx.supabase
    .from("integration_webhooks")
    .update(patch)
    .eq("id", id)
    .eq("store_id", ctx.store.id);

  if (error) {
    return { success: false, error: "save_failed" };
  }

  revalidateIntegrationsPaths();
  return { success: true };
}

export async function deleteWebhookAction(
  id: string,
): Promise<IntegrationActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { error } = await ctx.supabase
    .from("integration_webhooks")
    .delete()
    .eq("id", id)
    .eq("store_id", ctx.store.id);

  if (error) {
    return { success: false, error: "delete_failed" };
  }

  revalidateIntegrationsPaths();
  return { success: true };
}

export async function retryWebhookDeliveryAction(
  deliveryId: string,
): Promise<IntegrationActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { error } = await ctx.supabase
    .from("integration_webhook_deliveries")
    .update({
      status: "retrying",
      attempt_count: 0,
      next_retry_at: new Date().toISOString(),
    })
    .eq("id", deliveryId)
    .eq("store_id", ctx.store.id);

  if (error) {
    return { success: false, error: "save_failed" };
  }

  await writeIntegrationLog(ctx.supabase, {
    storeId: ctx.store.id,
    logType: "webhook",
    level: "info",
    message: `Webhook delivery ${deliveryId} queued for retry`,
  });

  revalidateIntegrationsPaths();
  return { success: true };
}

export async function rotateWebhookSecretAction(
  id: string,
): Promise<IntegrationActionResult<{ secret: string }>> {
  if (!isEncryptionAvailable()) {
    return { success: false, error: "encryption_unavailable" };
  }

  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const secret = generateWebhookSecret();

  const { error } = await ctx.supabase
    .from("integration_webhooks")
    .update({
      secret_hash: hashSecret(secret),
      secret_encrypted: encryptSecret(secret),
    })
    .eq("id", id)
    .eq("store_id", ctx.store.id);

  if (error) {
    return { success: false, error: "save_failed" };
  }

  revalidateIntegrationsPaths();
  return { success: true, data: { secret } };
}
