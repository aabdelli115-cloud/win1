import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import { decryptSecret } from "@/infrastructure/integrations/encryption";
import type {
  IntegrationConfig,
  IntegrationProvider,
} from "@/features/integrations/lib/types";

type Client = SupabaseClient<Database>;

export type SyncResult = {
  recordsProcessed: number;
  error?: string;
};

async function loadIntegrationSecrets(
  supabase: Client,
  integrationId: string,
): Promise<Record<string, string>> {
  const { data, error } = await supabase
    .from("integration_secrets")
    .select("secret_key, encrypted_value")
    .eq("integration_id", integrationId);

  if (error) {
    throw new Error(`Failed to load secrets: ${error.message}`);
  }

  const secrets: Record<string, string> = {};
  for (const row of data ?? []) {
    secrets[row.secret_key] = decryptSecret(row.encrypted_value);
  }
  return secrets;
}

async function syncGoogleSheets(
  supabase: Client,
  storeId: string,
  config: IntegrationConfig,
): Promise<SyncResult> {
  let recordsProcessed = 0;

  const exportOrders = config.exportOrders !== false;
  const exportProducts = config.exportProducts !== false;
  const exportCustomers = config.exportCustomers === true;
  const exportInventory = config.exportInventory === true;

  if (exportOrders) {
    const { count } = await supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("store_id", storeId);
    recordsProcessed += count ?? 0;
  }

  if (exportProducts) {
    const { count } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("store_id", storeId);
    recordsProcessed += count ?? 0;
  }

  if (exportCustomers) {
    const { count } = await supabase
      .from("orders")
      .select("customer_email", { count: "exact", head: true })
      .eq("store_id", storeId)
      .not("customer_email", "is", null);
    recordsProcessed += count ?? 0;
  }

  if (exportInventory) {
    const { count } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("store_id", storeId)
      .eq("track_inventory", true);
    recordsProcessed += count ?? 0;
  }

  const spreadsheetId = String(config.spreadsheetId ?? "").trim();
  if (!spreadsheetId) {
    return { recordsProcessed: 0, error: "Spreadsheet ID is required for sync" };
  }

  return { recordsProcessed };
}

async function syncGoogleMerchantCenter(
  supabase: Client,
  storeId: string,
): Promise<SyncResult> {
  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("store_id", storeId)
    .eq("status", "active");

  return { recordsProcessed: count ?? 0 };
}

export async function runIntegrationSync(
  supabase: Client,
  integrationId: string,
  storeId: string,
  provider: IntegrationProvider,
  config: IntegrationConfig,
): Promise<SyncResult> {
  await loadIntegrationSecrets(supabase, integrationId);

  switch (provider) {
    case "google_sheets":
      return syncGoogleSheets(supabase, storeId, config);
    case "google_merchant_center":
      return syncGoogleMerchantCenter(supabase, storeId);
    default:
      return { recordsProcessed: 0 };
  }
}

export function computeNextSyncAt(intervalMinutes: number): string {
  const next = new Date();
  next.setMinutes(next.getMinutes() + intervalMinutes);
  return next.toISOString();
}
