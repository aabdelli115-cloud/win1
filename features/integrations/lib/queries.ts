import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import { INTEGRATION_CATALOG } from "@/features/integrations/lib/catalog";
import type {
  ApiKeyRow,
  IntegrationCardData,
  IntegrationConnectionRow,
  IntegrationLogRow,
  IntegrationProvider,
  IntegrationSyncRunRow,
  IntegrationsOverview,
  LogsFilter,
  WebhookDeliveryRow,
  WebhookRow,
} from "@/features/integrations/lib/types";

type Client = SupabaseClient<Database>;

function mapConnection(
  row: Database["public"]["Tables"]["store_integrations"]["Row"],
  secretKeys: string[],
): IntegrationConnectionRow {
  return {
    id: row.id,
    storeId: row.store_id,
    provider: row.provider,
    status: row.status,
    healthStatus: row.health_status,
    enabled: row.enabled,
    config: (row.config ?? {}) as Record<string, unknown>,
    version: row.version,
    lastSyncAt: row.last_sync_at,
    nextSyncAt: row.next_sync_at,
    autoSyncEnabled: row.auto_sync_enabled,
    autoSyncIntervalMinutes: row.auto_sync_interval_minutes,
    lastValidatedAt: row.last_validated_at,
    validationError: row.validation_error,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    secretKeys,
  };
}

export async function listStoreIntegrations(
  supabase: Client,
  storeId: string,
): Promise<IntegrationConnectionRow[]> {
  const { data: rows, error } = await supabase
    .from("store_integrations")
    .select("*")
    .eq("store_id", storeId)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load integrations: ${error.message}`);
  }

  if (!rows?.length) {
    return [];
  }

  const ids = rows.map((r) => r.id);
  const { data: secrets } = await supabase
    .from("integration_secrets")
    .select("integration_id, secret_key")
    .in("integration_id", ids);

  const secretMap = new Map<string, string[]>();
  for (const secret of secrets ?? []) {
    const existing = secretMap.get(secret.integration_id) ?? [];
    existing.push(secret.secret_key);
    secretMap.set(secret.integration_id, existing);
  }

  return rows.map((row) => mapConnection(row, secretMap.get(row.id) ?? []));
}

export async function getStoreIntegration(
  supabase: Client,
  storeId: string,
  provider: IntegrationProvider,
): Promise<IntegrationConnectionRow | null> {
  const { data: row, error } = await supabase
    .from("store_integrations")
    .select("*")
    .eq("store_id", storeId)
    .eq("provider", provider)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load integration: ${error.message}`);
  }

  if (!row) {
    return null;
  }

  const { data: secrets } = await supabase
    .from("integration_secrets")
    .select("secret_key")
    .eq("integration_id", row.id);

  return mapConnection(row, (secrets ?? []).map((s) => s.secret_key));
}

export async function listWebhooks(
  supabase: Client,
  storeId: string,
): Promise<WebhookRow[]> {
  const { data, error } = await supabase
    .from("integration_webhooks")
    .select("*")
    .eq("store_id", storeId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load webhooks: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    direction: row.direction,
    name: row.name,
    url: row.url,
    endpointPath: row.endpoint_path,
    headers: (row.headers ?? {}) as Record<string, string>,
    enabled: row.enabled,
    eventTypes: row.event_types ?? [],
    lastTriggeredAt: row.last_triggered_at,
    createdAt: row.created_at,
    hasSecret: Boolean(row.secret_hash),
  }));
}

export async function listApiKeys(
  supabase: Client,
  storeId: string,
): Promise<ApiKeyRow[]> {
  const { data, error } = await supabase
    .from("integration_api_keys")
    .select("*")
    .eq("store_id", storeId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load API keys: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    keyPrefix: row.key_prefix,
    permissions: (row.permissions ?? []) as string[],
    expiresAt: row.expires_at,
    lastUsedAt: row.last_used_at,
    usageCount: row.usage_count,
    revokedAt: row.revoked_at,
    createdAt: row.created_at,
  }));
}

export async function listSyncRuns(
  supabase: Client,
  storeId: string,
  limit = 50,
): Promise<IntegrationSyncRunRow[]> {
  const { data, error } = await supabase
    .from("integration_sync_runs")
    .select("*, store_integrations(provider)")
    .eq("store_id", storeId)
    .order("started_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to load sync runs: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    integrationId: row.integration_id,
    provider:
      (row.store_integrations as { provider: IntegrationProvider } | null)
        ?.provider ?? "google_sheets",
    status: row.status,
    triggerType: row.trigger_type,
    recordsProcessed: row.records_processed,
    errorMessage: row.error_message,
    startedAt: row.started_at,
    completedAt: row.completed_at,
  }));
}

export async function listIntegrationLogs(
  supabase: Client,
  storeId: string,
  filter: LogsFilter = {},
): Promise<IntegrationLogRow[]> {
  let query = supabase
    .from("integration_logs")
    .select("*, store_integrations(provider)")
    .eq("store_id", storeId)
    .order("created_at", { ascending: false })
    .limit(filter.limit ?? 100);

  if (filter.logType) {
    query = query.eq("log_type", filter.logType);
  }

  if (filter.level) {
    query = query.eq("level", filter.level);
  }

  if (filter.search?.trim()) {
    query = query.ilike("message", `%${filter.search.trim()}%`);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to load logs: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    integrationId: row.integration_id,
    provider:
      (row.store_integrations as { provider: IntegrationProvider } | null)
        ?.provider ?? null,
    logType: row.log_type,
    level: row.level,
    message: row.message,
    metadata: (row.metadata ?? {}) as Record<string, unknown>,
    createdAt: row.created_at,
  }));
}

export async function listFailedWebhookDeliveries(
  supabase: Client,
  storeId: string,
  limit = 20,
): Promise<WebhookDeliveryRow[]> {
  const { data, error } = await supabase
    .from("integration_webhook_deliveries")
    .select("*, integration_webhooks(name)")
    .eq("store_id", storeId)
    .in("status", ["failed", "retrying"])
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to load webhook deliveries: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    webhookId: row.webhook_id,
    webhookName:
      (row.integration_webhooks as { name: string } | null)?.name ?? "Webhook",
    status: row.status,
    responseStatus: row.response_status,
    errorMessage: row.error_message,
    attemptCount: row.attempt_count,
    createdAt: row.created_at,
    completedAt: row.completed_at,
  }));
}

export async function getIntegrationsOverview(
  supabase: Client,
  storeId: string,
): Promise<IntegrationsOverview> {
  const [connections, webhooks, apiKeys, syncRuns, failedDeliveries] =
    await Promise.all([
      listStoreIntegrations(supabase, storeId),
      listWebhooks(supabase, storeId),
      listApiKeys(supabase, storeId),
      listSyncRuns(supabase, storeId, 10),
      listFailedWebhookDeliveries(supabase, storeId, 10),
    ]);

  const pendingSyncCount = syncRuns.filter(
    (r) => r.status === "pending" || r.status === "running",
  ).length;

  return {
    connections,
    webhooks,
    apiKeys,
    pendingSyncCount,
    failedDeliveryCount: failedDeliveries.length,
  };
}

export async function getIntegrationsDueForSync(
  supabase: Client,
): Promise<
  Array<{
    integrationId: string;
    storeId: string;
    provider: IntegrationProvider;
  }>
> {
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("store_integrations")
    .select("id, store_id, provider")
    .eq("enabled", true)
    .eq("auto_sync_enabled", true)
    .lte("next_sync_at", now);

  if (error) {
    throw new Error(`Failed to load due sync jobs: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    integrationId: row.id,
    storeId: row.store_id,
    provider: row.provider,
  }));
}

export function buildIntegrationCards(
  connections: IntegrationConnectionRow[],
): IntegrationCardData[] {
  const connectionMap = new Map(connections.map((c) => [c.provider, c]));

  return INTEGRATION_CATALOG.map((definition) => ({
    definition,
    connection: connectionMap.get(definition.provider) ?? null,
  }));
}
