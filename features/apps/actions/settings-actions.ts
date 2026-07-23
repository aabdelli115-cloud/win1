"use server";

import { z } from "zod";
import type { Database, Json } from "@/infrastructure/supabase/database.types";
import {
  encryptSecret,
  generateApiKey,
  generateWebhookSecret,
  hashSecret,
} from "@/infrastructure/integrations/encryption";
import {
  getOwnedStoreContext,
  writeAppLog,
} from "@/features/apps/lib/store-context";
import { revalidateAppsPaths } from "@/features/apps/lib/revalidate";
import { WEBHOOK_EVENTS } from "@/features/apps/lib/constants";
import type { AppActionResult, MarketplaceWebhookEvent } from "@/features/apps/lib/types";

const configSchema = z.record(z.string(), z.unknown());

const webhookSchema = z.object({
  url: z.string().url(),
  eventTypes: z.array(z.enum(WEBHOOK_EVENTS as [string, ...string[]])).min(1),
  enabled: z.boolean().default(true),
});

const oauthSchema = z.object({
  redirectUris: z.array(z.string().url()).min(1),
});

export async function saveAppConfigAction(
  installationId: string,
  config: Record<string, unknown>,
): Promise<AppActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const parsed = configSchema.safeParse(config);
  if (!parsed.success) {
    return { success: false, error: "validation_failed" };
  }

  const { error } = await ctx.supabase
    .from("store_installed_apps")
    .update({ config: parsed.data as Json })
    .eq("id", installationId)
    .eq("store_id", ctx.store.id);

  if (error) {
    return { success: false, error: "save_failed" };
  }

  await writeAppLog(ctx.supabase, {
    storeId: ctx.store.id,
    installationId,
    logType: "config",
    message: "App configuration updated",
  });

  revalidateAppsPaths();
  return { success: true, data: undefined };
}

export async function saveAppSecretAction(
  installationId: string,
  secretKey: string,
  value: string,
): Promise<AppActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  if (!secretKey.trim() || !value.trim()) {
    return { success: false, error: "validation_failed" };
  }

  const { data: installation } = await ctx.supabase
    .from("store_installed_apps")
    .select("id")
    .eq("id", installationId)
    .eq("store_id", ctx.store.id)
    .maybeSingle();

  if (!installation) {
    return { success: false, error: "not_found" };
  }

  const { error } = await ctx.supabase.from("store_app_secrets").upsert(
    {
      installation_id: installationId,
      secret_key: secretKey.trim(),
      encrypted_value: encryptSecret(value.trim()),
    },
    { onConflict: "installation_id,secret_key" },
  );

  if (error) {
    return { success: false, error: "save_failed" };
  }

  await writeAppLog(ctx.supabase, {
    storeId: ctx.store.id,
    installationId,
    logType: "config",
    message: `Secret "${secretKey}" updated`,
  });

  revalidateAppsPaths();
  return { success: true, data: undefined };
}

export async function generateAppApiKeyAction(
  installationId: string,
  name: string,
): Promise<AppActionResult<{ keyPrefix: string }>> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { data: installation } = await ctx.supabase
    .from("store_installed_apps")
    .select("id")
    .eq("id", installationId)
    .eq("store_id", ctx.store.id)
    .maybeSingle();

  if (!installation) {
    return { success: false, error: "not_found" };
  }

  const { fullKey, prefix } = generateApiKey();
  const secretKey = `api_key_${name.trim().replace(/\s+/g, "_").toLowerCase() || "default"}`;

  const { error } = await ctx.supabase.from("store_app_secrets").upsert(
    {
      installation_id: installationId,
      secret_key: secretKey,
      encrypted_value: encryptSecret(fullKey),
    },
    { onConflict: "installation_id,secret_key" },
  );

  if (error) {
    return { success: false, error: "save_failed" };
  }

  await writeAppLog(ctx.supabase, {
    storeId: ctx.store.id,
    installationId,
    logType: "config",
    message: `API key generated: ${secretKey}`,
    metadata: { prefix },
  });

  revalidateAppsPaths();
  return { success: true, data: { keyPrefix: prefix } };
}

export async function createAppWebhookAction(
  installationId: string,
  input: z.infer<typeof webhookSchema>,
): Promise<AppActionResult<{ webhookId: string }>> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const parsed = webhookSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "validation_failed" };
  }

  const secret = generateWebhookSecret();

  const { data, error } = await ctx.supabase
    .from("store_app_webhooks")
    .insert({
      installation_id: installationId,
      store_id: ctx.store.id,
      url: parsed.data.url,
      secret_hash: hashSecret(secret),
      secret_encrypted: encryptSecret(secret),
      event_types: parsed.data.eventTypes as Database["public"]["Enums"]["marketplace_webhook_event"][],
      enabled: parsed.data.enabled,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { success: false, error: "save_failed" };
  }

  await writeAppLog(ctx.supabase, {
    storeId: ctx.store.id,
    installationId,
    logType: "webhook",
    message: "Webhook endpoint created",
    metadata: { url: parsed.data.url },
  });

  revalidateAppsPaths();
  return { success: true, data: { webhookId: data.id } };
}

export async function deleteAppWebhookAction(
  webhookId: string,
): Promise<AppActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { error } = await ctx.supabase
    .from("store_app_webhooks")
    .delete()
    .eq("id", webhookId)
    .eq("store_id", ctx.store.id);

  if (error) {
    return { success: false, error: "delete_failed" };
  }

  revalidateAppsPaths();
  return { success: true, data: undefined };
}

export async function updateOAuthClientAction(
  installationId: string,
  input: z.infer<typeof oauthSchema>,
): Promise<AppActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const parsed = oauthSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "validation_failed" };
  }

  const { error } = await ctx.supabase
    .from("store_app_oauth_clients")
    .update({ redirect_uris: parsed.data.redirectUris })
    .eq("installation_id", installationId);

  if (error) {
    return { success: false, error: "save_failed" };
  }

  await writeAppLog(ctx.supabase, {
    storeId: ctx.store.id,
    installationId,
    logType: "oauth",
    message: "OAuth redirect URIs updated",
  });

  revalidateAppsPaths();
  return { success: true, data: undefined };
}

export async function rotateOAuthSecretAction(
  installationId: string,
): Promise<AppActionResult<{ clientId: string }>> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { data: client } = await ctx.supabase
    .from("store_app_oauth_clients")
    .select("client_id")
    .eq("installation_id", installationId)
    .maybeSingle();

  if (!client) {
    return { success: false, error: "not_found" };
  }

  const { fullKey } = generateApiKey();

  await ctx.supabase
    .from("store_app_oauth_clients")
    .update({
      client_secret_hash: hashSecret(fullKey),
      client_secret_encrypted: encryptSecret(fullKey),
    })
    .eq("installation_id", installationId);

  await ctx.supabase.from("store_app_secrets").upsert(
    {
      installation_id: installationId,
      secret_key: "client_secret",
      encrypted_value: encryptSecret(fullKey),
    },
    { onConflict: "installation_id,secret_key" },
  );

  await writeAppLog(ctx.supabase, {
    storeId: ctx.store.id,
    installationId,
    logType: "oauth",
    message: "OAuth client secret rotated",
  });

  revalidateAppsPaths();
  return { success: true, data: { clientId: client.client_id } };
}
