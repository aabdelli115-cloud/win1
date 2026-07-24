import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";

type AnyClient = SupabaseClient<any>;

function db(client: SupabaseClient<Database>): AnyClient {
  return client as unknown as AnyClient;
}

export type ControlProvider = {
  id: string; slug: string; name: string; kind: string; status: string;
  environment: string; priority: number; isDefault: boolean; healthStatus: string;
  documentationUrl: string | null;
};

export async function listControlProviders(client: SupabaseClient<Database>): Promise<ControlProvider[]> {
  const { data, error } = await db(client).from("platform_service_providers").select("*")
    .order("kind").order("priority").limit(250);
  if (error) throw new Error(`Failed to load providers: ${error.message}`);
  return (data ?? []).map((row: any) => ({
    id: row.id, slug: row.slug, name: row.name, kind: row.kind, status: row.status,
    environment: row.environment, priority: row.priority, isDefault: row.is_default,
    healthStatus: row.health_status, documentationUrl: row.documentation_url,
  }));
}

export async function listFeatureFlags(client: SupabaseClient<Database>) {
  const { data, error } = await db(client).from("platform_feature_flags").select("*")
    .order("slug").limit(250);
  if (error) throw new Error(`Failed to load feature flags: ${error.message}`);
  return data ?? [];
}

export async function getMonitoringSnapshot(client: SupabaseClient<Database>) {
  const [health, jobs, loginEvents] = await Promise.all([
    db(client).from("platform_health_checks").select("*").order("checked_at", { ascending: false }).limit(50),
    db(client).from("platform_job_runs").select("*").order("created_at", { ascending: false }).limit(50),
    db(client).from("platform_login_events").select("*").order("created_at", { ascending: false }).limit(50),
  ]);
  if (health.error || jobs.error || loginEvents.error) throw new Error("Failed to load monitoring data");
  return { health: health.data ?? [], jobs: jobs.data ?? [], loginEvents: loginEvents.data ?? [] };
}

export async function listMarketplaceAppsForAdmin(client: SupabaseClient<Database>) {
  const { data, error } = await db(client).from("marketplace_apps").select("*")
    .order("created_at", { ascending: false }).limit(250);
  if (error) throw new Error(`Failed to load marketplace apps: ${error.message}`);
  return data ?? [];
}

export async function listPlatformThemes(client: SupabaseClient<Database>) {
  const { data, error } = await db(client).from("platform_theme_catalog").select("*")
    .order("created_at", { ascending: false }).limit(250);
  if (error) throw new Error(`Failed to load themes: ${error.message}`);
  return data ?? [];
}

export async function listPromotions(client: SupabaseClient<Database>) {
  const { data, error } = await db(client).from("platform_promotions").select("*")
    .order("created_at", { ascending: false }).limit(250);
  if (error) throw new Error(`Failed to load promotions: ${error.message}`);
  return data ?? [];
}
