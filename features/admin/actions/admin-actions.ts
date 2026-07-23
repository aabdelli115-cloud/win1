"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { requireAdminUser } from "@/infrastructure/auth/session";

type Result = { success: true } | { success: false; error: string };
type AdminClient = any;

async function context() {
  const user = await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  return { user, supabase: supabase as unknown as AdminClient };
}

async function audit(
  supabase: AdminClient,
  actorId: string,
  action: string,
  entityType: string,
  entityId: string,
  metadata: Record<string, unknown> = {},
) {
  await supabase.from("platform_audit_logs").insert({
    actor_id: actorId, action, entity_type: entityType, entity_id: entityId, metadata,
  });
}

function refreshAdmin() {
  revalidatePath("/admin", "layout");
  revalidatePath("/[locale]/admin", "layout");
}

export async function updateStoreAdminAction(
  storeId: string,
  input: { status?: "draft" | "active" | "paused" | "suspended"; plan?: string },
): Promise<Result> {
  const { user, supabase } = await context();
  const { error } = await supabase.from("stores").update(input).eq("id", storeId);
  if (error) return { success: false, error: "save_failed" };
  await audit(supabase, user.id, "store.updated", "store", storeId, input);
  refreshAdmin();
  return { success: true };
}

export async function updateUserRoleAdminAction(
  userId: string,
  role: "admin" | "merchant" | "staff" | "customer",
): Promise<Result> {
  const { user, supabase } = await context();
  if (user.id === userId && role !== "admin") return { success: false, error: "self_role_change" };
  const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
  if (error) return { success: false, error: "save_failed" };
  await audit(supabase, user.id, "user.role_updated", "user", userId, { role });
  refreshAdmin();
  return { success: true };
}

export async function updateSubscriptionAdminAction(
  subscriptionId: string,
  status: "trialing" | "active" | "past_due" | "paused" | "cancelled" | "expired",
): Promise<Result> {
  const { user, supabase } = await context();
  const { error } = await supabase.from("store_subscriptions").update({ status }).eq("id", subscriptionId);
  if (error) return { success: false, error: "save_failed" };
  await supabase.from("subscription_events").insert({
    subscription_id: subscriptionId, actor_id: user.id, event_type: "status_changed", next_status: status,
  });
  await audit(supabase, user.id, "subscription.status_updated", "subscription", subscriptionId, { status });
  refreshAdmin();
  return { success: true };
}

export async function updateReportAdminAction(
  reportId: string,
  status: "open" | "reviewing" | "resolved" | "dismissed",
): Promise<Result> {
  const { user, supabase } = await context();
  const resolved = status === "resolved" || status === "dismissed";
  const { error } = await supabase.from("platform_reports").update({
    status, resolved_by: resolved ? user.id : null, resolved_at: resolved ? new Date().toISOString() : null,
  }).eq("id", reportId);
  if (error) return { success: false, error: "save_failed" };
  await audit(supabase, user.id, "report.status_updated", "report", reportId, { status });
  refreshAdmin();
  return { success: true };
}

export async function updateModerationCaseAction(
  caseId: string,
  status: "pending" | "approved" | "rejected" | "suspended",
): Promise<Result> {
  const { user, supabase } = await context();
  const resolved = status !== "pending";
  const { error } = await supabase.from("moderation_cases").update({
    status, resolved_by: resolved ? user.id : null, resolved_at: resolved ? new Date().toISOString() : null,
  }).eq("id", caseId);
  if (error) return { success: false, error: "save_failed" };
  await audit(supabase, user.id, "moderation.status_updated", "moderation_case", caseId, { status });
  refreshAdmin();
  return { success: true };
}

export async function savePlatformSettingAction(
  key: string,
  value: Record<string, unknown>,
  isPublic: boolean,
): Promise<Result> {
  const { user, supabase } = await context();
  if (!/^[a-z][a-z0-9_.]*$/.test(key)) return { success: false, error: "validation_failed" };
  const { error } = await supabase.from("platform_settings").upsert({
    key, value, is_public: isPublic, updated_by: user.id,
  });
  if (error) return { success: false, error: "save_failed" };
  await audit(supabase, user.id, "platform_setting.saved", "platform_setting", key, { isPublic });
  refreshAdmin();
  return { success: true };
}
