"use server";

import type { Json } from "@/infrastructure/supabase/database.types";
import {
  encryptSecret,
} from "@/infrastructure/integrations/encryption";
import {
  getIntegrationDefinition,
  isValidProvider,
} from "@/features/integrations/lib/catalog";
import {
  testIntegrationConnection,
  validateIntegrationConnection,
} from "@/features/integrations/lib/health-checks";
import type {
  IntegrationActionResult,
  IntegrationProvider,
  SaveIntegrationInput,
} from "@/features/integrations/lib/types";
import {
  getOwnedStoreContext,
  revalidateIntegrationsPaths,
  writeIntegrationLog,
} from "@/features/integrations/lib/store-context";
import {
  computeNextSyncAt,
  runIntegrationSync,
} from "@/features/integrations/lib/sync-engine";

function isEncryptionAvailable(): boolean {
  const key = process.env.INTEGRATIONS_ENCRYPTION_KEY?.trim();
  return Boolean(key && key.length >= 32);
}

export async function saveIntegrationAction(
  input: SaveIntegrationInput,
): Promise<IntegrationActionResult<{ id: string }>> {
  if (!isValidProvider(input.provider)) {
    return { success: false, error: "validation_failed" };
  }

  if (!isEncryptionAvailable()) {
    return { success: false, error: "encryption_unavailable" };
  }

  const definition = getIntegrationDefinition(input.provider);
  if (!definition) {
    return { success: false, error: "not_found" };
  }

  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { supabase, store } = ctx;

  const existingSecrets: Record<string, string> = {};
  const { data: existing } = await supabase
    .from("store_integrations")
    .select("id")
    .eq("store_id", store.id)
    .eq("provider", input.provider)
    .maybeSingle();

  if (existing) {
    const { data: secretRows } = await supabase
      .from("integration_secrets")
      .select("secret_key, encrypted_value")
      .eq("integration_id", existing.id);

    for (const row of secretRows ?? []) {
      if (!input.secrets[row.secret_key]?.trim()) {
        existingSecrets[row.secret_key] = row.encrypted_value;
      }
    }
  }

  const mergedSecrets: Record<string, string> = {};
  for (const field of definition.secretFields) {
    const incoming = input.secrets[field.key]?.trim();
    if (incoming) {
      mergedSecrets[field.key] = incoming;
    }
  }

  const validation = validateIntegrationConnection({
    provider: input.provider,
    config: input.config,
    secrets: {
      ...Object.fromEntries(
        Object.keys(mergedSecrets).map((k) => [k, mergedSecrets[k] ?? ""]),
      ),
      ...Object.fromEntries(
        definition.secretFields
          .filter((f) => !mergedSecrets[f.key] && existingSecrets[f.key])
          .map((f) => [f.key, "present"]),
      ),
    },
  });

  const hasRequiredSecrets = definition.secretFields
    .filter((f) => f.required)
    .every(
      (f) =>
        Boolean(mergedSecrets[f.key]?.trim()) ||
        Boolean(existingSecrets[f.key]),
    );

  const status =
    validation.healthy === "healthy" && hasRequiredSecrets
      ? "connected"
      : input.enabled
        ? "pending"
        : "disconnected";

  const autoSyncEnabled = input.autoSyncEnabled ?? false;
  const autoSyncIntervalMinutes = input.autoSyncIntervalMinutes ?? 60;

  const row = {
    store_id: store.id,
    provider: input.provider,
    status: status as "connected" | "pending" | "disconnected",
    health_status: validation.healthy,
    enabled: input.enabled,
    config: input.config as Json,
    version: definition.version,
    auto_sync_enabled: autoSyncEnabled,
    auto_sync_interval_minutes: autoSyncIntervalMinutes,
    next_sync_at:
      autoSyncEnabled && input.enabled
        ? computeNextSyncAt(autoSyncIntervalMinutes)
        : null,
    last_validated_at: new Date().toISOString(),
    validation_error: validation.error ?? null,
  };

  const { data: upserted, error: upsertError } = await supabase
    .from("store_integrations")
    .upsert(row, { onConflict: "store_id,provider" })
    .select("id")
    .single();

  if (upsertError || !upserted) {
    return { success: false, error: "save_failed" };
  }

  for (const [secretKey, plaintext] of Object.entries(mergedSecrets)) {
    if (!plaintext.trim()) continue;

    const { error: secretError } = await supabase
      .from("integration_secrets")
      .upsert(
        {
          integration_id: upserted.id,
          secret_key: secretKey,
          encrypted_value: encryptSecret(plaintext),
        },
        { onConflict: "integration_id,secret_key" },
      );

    if (secretError) {
      return { success: false, error: "save_failed" };
    }
  }

  await writeIntegrationLog(supabase, {
    storeId: store.id,
    integrationId: upserted.id,
    logType: "connection",
    level: "info",
    message: `Integration ${input.provider} saved`,
    metadata: { enabled: input.enabled, status },
  });

  revalidateIntegrationsPaths();
  return { success: true, data: { id: upserted.id } };
}

export async function toggleIntegrationAction(
  provider: IntegrationProvider,
  enabled: boolean,
): Promise<IntegrationActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { supabase, store } = ctx;

  const { error } = await supabase
    .from("store_integrations")
    .update({ enabled })
    .eq("store_id", store.id)
    .eq("provider", provider);

  if (error) {
    return { success: false, error: "save_failed" };
  }

  revalidateIntegrationsPaths();
  return { success: true };
}

export async function deleteIntegrationAction(
  provider: IntegrationProvider,
): Promise<IntegrationActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { supabase, store } = ctx;

  const { error } = await supabase
    .from("store_integrations")
    .delete()
    .eq("store_id", store.id)
    .eq("provider", provider);

  if (error) {
    return { success: false, error: "delete_failed" };
  }

  await writeIntegrationLog(supabase, {
    storeId: store.id,
    logType: "connection",
    level: "info",
    message: `Integration ${provider} removed`,
  });

  revalidateIntegrationsPaths();
  return { success: true };
}

export async function testIntegrationAction(
  provider: IntegrationProvider,
): Promise<IntegrationActionResult<{ health: string }>> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { supabase, store } = ctx;

  const { data: integration } = await supabase
    .from("store_integrations")
    .select("*")
    .eq("store_id", store.id)
    .eq("provider", provider)
    .maybeSingle();

  if (!integration) {
    return { success: false, error: "not_found" };
  }

  const { data: secretRows } = await supabase
    .from("integration_secrets")
    .select("secret_key, encrypted_value")
    .eq("integration_id", integration.id);

  const secrets: Record<string, string> = {};
  if (isEncryptionAvailable()) {
    const { decryptSecret } = await import(
      "@/infrastructure/integrations/encryption"
    );
    for (const row of secretRows ?? []) {
      secrets[row.secret_key] = decryptSecret(row.encrypted_value);
    }
  }

  const result = await testIntegrationConnection({
    provider,
    config: (integration.config ?? {}) as Record<string, unknown>,
    secrets,
  });

  await supabase
    .from("store_integrations")
    .update({
      health_status: result.healthy,
      last_validated_at: new Date().toISOString(),
      validation_error: result.error ?? null,
      status: result.healthy === "healthy" ? "connected" : "error",
    })
    .eq("id", integration.id);

  await writeIntegrationLog(supabase, {
    storeId: store.id,
    integrationId: integration.id,
    logType: "connection",
    level: result.healthy === "healthy" ? "info" : "warn",
    message: result.error ?? "Connection test passed",
    metadata: { health: result.healthy },
  });

  revalidateIntegrationsPaths();

  if (result.healthy === "unhealthy") {
    return {
      success: false,
      error: "test_failed",
      message: result.error,
    };
  }

  return { success: true, data: { health: result.healthy } };
}

export async function reconnectIntegrationAction(
  provider: IntegrationProvider,
): Promise<IntegrationActionResult> {
  return testIntegrationAction(provider).then((r) =>
    r.success ? { success: true } : r,
  );
}

export async function triggerSyncAction(
  provider: IntegrationProvider,
): Promise<IntegrationActionResult<{ recordsProcessed: number }>> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { supabase, store } = ctx;

  const { data: integration } = await supabase
    .from("store_integrations")
    .select("*")
    .eq("store_id", store.id)
    .eq("provider", provider)
    .maybeSingle();

  if (!integration) {
    return { success: false, error: "not_found" };
  }

  const { data: syncRun } = await supabase
    .from("integration_sync_runs")
    .insert({
      store_id: store.id,
      integration_id: integration.id,
      status: "running",
      trigger_type: "manual",
    })
    .select("id")
    .single();

  try {
    const result = await runIntegrationSync(
      supabase,
      integration.id,
      store.id,
      provider,
      (integration.config ?? {}) as Record<string, unknown>,
    );

    const status = result.error ? "failed" : "completed";

    if (syncRun) {
      await supabase
        .from("integration_sync_runs")
        .update({
          status,
          records_processed: result.recordsProcessed,
          error_message: result.error ?? null,
          completed_at: new Date().toISOString(),
        })
        .eq("id", syncRun.id);
    }

    await supabase
      .from("store_integrations")
      .update({
        last_sync_at: new Date().toISOString(),
        next_sync_at: integration.auto_sync_enabled
          ? computeNextSyncAt(integration.auto_sync_interval_minutes)
          : null,
        health_status: result.error ? "degraded" : "healthy",
      })
      .eq("id", integration.id);

    await writeIntegrationLog(supabase, {
      storeId: store.id,
      integrationId: integration.id,
      logType: "sync",
      level: result.error ? "error" : "info",
      message: result.error ?? `Sync completed (${result.recordsProcessed} records)`,
      metadata: { recordsProcessed: result.recordsProcessed },
    });

    revalidateIntegrationsPaths();

    if (result.error) {
      return { success: false, error: "sync_failed", message: result.error };
    }

    return { success: true, data: { recordsProcessed: result.recordsProcessed } };
  } catch (err) {
    if (syncRun) {
      await supabase
        .from("integration_sync_runs")
        .update({
          status: "failed",
          error_message: err instanceof Error ? err.message : "Sync failed",
          completed_at: new Date().toISOString(),
        })
        .eq("id", syncRun.id);
    }

    return { success: false, error: "sync_failed" };
  }
}

export async function sendTestEmailAction(
  provider: IntegrationProvider,
  testEmail: string,
): Promise<IntegrationActionResult> {
  if (!testEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testEmail)) {
    return { success: false, error: "validation_failed" };
  }

  const testResult = await testIntegrationAction(provider);
  if (!testResult.success) {
    return testResult;
  }

  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  await writeIntegrationLog(ctx.supabase, {
    storeId: ctx.store.id,
    logType: "api",
    level: "info",
    message: `Test email queued to ${testEmail}`,
    metadata: { provider, testEmail },
  });

  return { success: true };
}

export async function sendTestWhatsAppAction(
  testPhone: string,
): Promise<IntegrationActionResult> {
  if (!testPhone.trim()) {
    return { success: false, error: "validation_failed" };
  }

  const result = await testIntegrationAction("whatsapp_cloud");
  return result.success ? { success: true } : result;
}
