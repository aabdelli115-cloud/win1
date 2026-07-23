import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import type {
  AdminReport,
  AdminStore,
  AdminSubscription,
  AdminUser,
  BillingPlan,
  ModerationCase,
  PlatformAnalytics,
  PlatformAuditLog,
  PlatformSetting,
} from "@/features/admin/lib/types";

type Client = SupabaseClient<Database>;
type AdminClient = SupabaseClient<any>;

function adminClient(client: Client): AdminClient {
  return client as unknown as AdminClient;
}

export async function getPlatformAnalytics(client: Client): Promise<PlatformAnalytics> {
  const db = adminClient(client);
  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);

  const [stores, activeStores, suspendedStores, users, newUsers, orders, subscriptions] =
    await Promise.all([
      db.from("stores").select("id", { count: "exact", head: true }),
      db.from("stores").select("id", { count: "exact", head: true }).eq("status", "active"),
      db.from("stores").select("id", { count: "exact", head: true }).eq("status", "suspended"),
      db.from("profiles").select("id", { count: "exact", head: true }),
      db.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", monthStart.toISOString()),
      db.from("orders").select("total_amount, currency"),
      db.from("store_subscriptions").select("status"),
    ]);

  const orderRows = orders.data ?? [];
  const subscriptionsRows = subscriptions.data ?? [];

  return {
    stores: {
      total: stores.count ?? 0,
      active: activeStores.count ?? 0,
      suspended: suspendedStores.count ?? 0,
    },
    users: { total: users.count ?? 0, newThisMonth: newUsers.count ?? 0 },
    commerce: {
      orders: orderRows.length,
      gmv: orderRows.reduce((sum: number, row: { total_amount: number }) => sum + row.total_amount, 0),
      currency: orderRows[0]?.currency ?? "DZD",
    },
    subscriptions: {
      active: subscriptionsRows.filter((row: { status: string }) => row.status === "active").length,
      trialing: subscriptionsRows.filter((row: { status: string }) => row.status === "trialing").length,
      pastDue: subscriptionsRows.filter((row: { status: string }) => row.status === "past_due").length,
    },
  };
}

export async function listAdminStores(client: Client): Promise<AdminStore[]> {
  const { data, error } = await adminClient(client)
    .from("stores")
    .select("id, name, slug, owner_id, status, plan, onboarding_completed, created_at, profiles!stores_owner_id_fkey(email)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(`Failed to load stores: ${error.message}`);
  return (data ?? []).map((row: any) => ({
    id: row.id, name: row.name, slug: row.slug, ownerId: row.owner_id,
    ownerEmail: row.profiles?.email ?? null, status: row.status, plan: row.plan,
    onboardingCompleted: row.onboarding_completed, createdAt: row.created_at,
  }));
}

export async function listAdminUsers(client: Client): Promise<AdminUser[]> {
  const { data, error } = await adminClient(client)
    .from("profiles")
    .select("id, email, full_name, role, phone, locale, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(`Failed to load users: ${error.message}`);
  return (data ?? []).map((row: any) => ({
    id: row.id, email: row.email, fullName: row.full_name, role: row.role,
    phone: row.phone, locale: row.locale, createdAt: row.created_at,
  }));
}

export async function listOrganizations(client: Client): Promise<Array<{
  id: string; name: string; slug: string; status: string; createdAt: string;
}>> {
  const { data, error } = await adminClient(client).from("organizations")
    .select("id, name, slug, status, created_at").order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error(`Failed to load organizations: ${error.message}`);
  return (data ?? []).map((row: any) => ({
    id: row.id, name: row.name, slug: row.slug, status: row.status, createdAt: row.created_at,
  }));
}

export async function listBillingPlans(client: Client): Promise<BillingPlan[]> {
  const { data, error } = await adminClient(client).from("billing_plans").select("*").order("amount_minor");
  if (error) throw new Error(`Failed to load billing plans: ${error.message}`);
  return (data ?? []).map((row: any) => ({
    id: row.id, code: row.code, name: row.name, amountMinor: row.amount_minor,
    currency: row.currency, intervalUnit: row.interval_unit, active: row.active,
  }));
}

export async function listAdminSubscriptions(client: Client): Promise<AdminSubscription[]> {
  const { data, error } = await adminClient(client)
    .from("store_subscriptions")
    .select("id, store_id, status, current_period_end, stores(name), billing_plans(name)")
    .order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error(`Failed to load subscriptions: ${error.message}`);
  return (data ?? []).map((row: any) => ({
    id: row.id, storeId: row.store_id, storeName: row.stores?.name ?? "—",
    planName: row.billing_plans?.name ?? "—", status: row.status,
    currentPeriodEnd: row.current_period_end,
  }));
}

export async function listPlatformSettings(client: Client): Promise<PlatformSetting[]> {
  const { data, error } = await adminClient(client).from("platform_settings").select("*").order("key");
  if (error) throw new Error(`Failed to load platform settings: ${error.message}`);
  return (data ?? []).map((row: any) => ({
    key: row.key, value: row.value ?? {}, description: row.description,
    isPublic: row.is_public, updatedAt: row.updated_at,
  }));
}

export async function listPlatformAuditLogs(client: Client): Promise<PlatformAuditLog[]> {
  const { data, error } = await adminClient(client)
    .from("platform_audit_logs")
    .select("id, action, entity_type, entity_id, metadata, created_at, profiles!platform_audit_logs_actor_id_fkey(email)")
    .order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error(`Failed to load audit logs: ${error.message}`);
  return (data ?? []).map((row: any) => ({
    id: row.id, actorEmail: row.profiles?.email ?? null, action: row.action,
    entityType: row.entity_type, entityId: row.entity_id, metadata: row.metadata ?? {},
    createdAt: row.created_at,
  }));
}

export async function listPlatformReports(client: Client): Promise<AdminReport[]> {
  const { data, error } = await adminClient(client).from("platform_reports").select("*")
    .order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error(`Failed to load reports: ${error.message}`);
  return (data ?? []).map((row: any) => ({
    id: row.id, targetType: row.target_type, targetId: row.target_id,
    reason: row.reason, status: row.status, createdAt: row.created_at,
  }));
}

export async function listModerationCases(client: Client): Promise<ModerationCase[]> {
  const { data, error } = await adminClient(client).from("moderation_cases").select("*")
    .order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error(`Failed to load moderation cases: ${error.message}`);
  return (data ?? []).map((row: any) => ({
    id: row.id, targetType: row.target_type, targetId: row.target_id,
    reason: row.reason, status: row.status, createdAt: row.created_at,
  }));
}
