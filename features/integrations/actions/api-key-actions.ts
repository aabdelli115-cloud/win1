"use server";

import {
  generateApiKey,
  hashSecret,
} from "@/infrastructure/integrations/encryption";
import type {
  CreateApiKeyInput,
  IntegrationActionResult,
} from "@/features/integrations/lib/types";
import {
  getOwnedStoreContext,
  revalidateIntegrationsPaths,
  writeIntegrationLog,
} from "@/features/integrations/lib/store-context";

export async function createApiKeyAction(
  input: CreateApiKeyInput,
): Promise<IntegrationActionResult<{ id: string; key: string }>> {
  if (!input.name.trim()) {
    return { success: false, error: "validation_failed" };
  }

  if (!input.permissions.length) {
    return { success: false, error: "validation_failed" };
  }

  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { fullKey, prefix } = generateApiKey();

  const { data, error } = await ctx.supabase
    .from("integration_api_keys")
    .insert({
      store_id: ctx.store.id,
      name: input.name.trim(),
      key_prefix: prefix,
      key_hash: hashSecret(fullKey),
      permissions: input.permissions,
      expires_at: input.expiresAt ?? null,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { success: false, error: "save_failed" };
  }

  await writeIntegrationLog(ctx.supabase, {
    storeId: ctx.store.id,
    logType: "api",
    level: "info",
    message: `API key "${input.name}" created`,
    metadata: { keyId: data.id, prefix },
  });

  revalidateIntegrationsPaths();
  return { success: true, data: { id: data.id, key: fullKey } };
}

export async function rotateApiKeyAction(
  id: string,
): Promise<IntegrationActionResult<{ key: string }>> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { fullKey, prefix } = generateApiKey();

  const { error } = await ctx.supabase
    .from("integration_api_keys")
    .update({
      key_prefix: prefix,
      key_hash: hashSecret(fullKey),
      usage_count: 0,
      last_used_at: null,
    })
    .eq("id", id)
    .eq("store_id", ctx.store.id)
    .is("revoked_at", null);

  if (error) {
    return { success: false, error: "save_failed" };
  }

  await writeIntegrationLog(ctx.supabase, {
    storeId: ctx.store.id,
    logType: "api",
    level: "info",
    message: `API key rotated`,
    metadata: { keyId: id },
  });

  revalidateIntegrationsPaths();
  return { success: true, data: { key: fullKey } };
}

export async function revokeApiKeyAction(
  id: string,
): Promise<IntegrationActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { error } = await ctx.supabase
    .from("integration_api_keys")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", id)
    .eq("store_id", ctx.store.id);

  if (error) {
    return { success: false, error: "delete_failed" };
  }

  revalidateIntegrationsPaths();
  return { success: true };
}

export async function deleteApiKeyAction(
  id: string,
): Promise<IntegrationActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { error } = await ctx.supabase
    .from("integration_api_keys")
    .delete()
    .eq("id", id)
    .eq("store_id", ctx.store.id);

  if (error) {
    return { success: false, error: "delete_failed" };
  }

  revalidateIntegrationsPaths();
  return { success: true };
}

export async function exportLogsAction(
  logType?: string,
): Promise<IntegrationActionResult<{ csv: string }>> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  let query = ctx.supabase
    .from("integration_logs")
    .select("created_at, log_type, level, message")
    .eq("store_id", ctx.store.id)
    .order("created_at", { ascending: false })
    .limit(1000);

  if (logType) {
    query = query.eq("log_type", logType as "connection");
  }

  const { data, error } = await query;

  if (error) {
    return { success: false, error: "save_failed" };
  }

  const header = "timestamp,type,level,message\n";
  const rows = (data ?? [])
    .map(
      (row) =>
        `"${row.created_at}","${row.log_type}","${row.level}","${row.message.replace(/"/g, '""')}"`,
    )
    .join("\n");

  return { success: true, data: { csv: header + rows } };
}
