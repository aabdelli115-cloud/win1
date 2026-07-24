"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { encryptSecret } from "@/infrastructure/integrations/encryption";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { requireAdminUser } from "@/infrastructure/auth/session";

type Result = { success: true } | { success: false; error: string };

async function admin() {
  const user = await requireAdminUser();
  return { user, db: (await createSupabaseServerClient()) as any };
}

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/[locale]/admin", "layout");
}

export async function setFeatureFlagAction(
  id: string,
  patch: {
    enabled?: boolean;
    visible?: boolean;
    isBeta?: boolean;
    internalOnly?: boolean;
  },
): Promise<Result> {
  const { user, db } = await admin();
  const { error } = await db
    .from("platform_feature_flags")
    .update({
      enabled: patch.enabled,
      visible: patch.visible,
      is_beta: patch.isBeta,
      internal_only: patch.internalOnly,
    })
    .eq("id", id);
  if (error) return { success: false, error: "save_failed" };
  await db.from("platform_audit_logs").insert({
    actor_id: user.id,
    action: "feature_flag.updated",
    entity_type: "feature_flag",
    entity_id: id,
    metadata: patch,
  });
  revalidateTag("meta-platform-control");
  refresh();
  return { success: true };
}

export async function setProviderStatusAction(
  id: string,
  status: "enabled" | "disabled" | "beta" | "coming_soon",
): Promise<Result> {
  const { user, db } = await admin();
  const { error } = await db
    .from("platform_service_providers")
    .update({ status })
    .eq("id", id);
  if (error) return { success: false, error: "save_failed" };
  await db.from("platform_audit_logs").insert({
    actor_id: user.id,
    action: "provider.status_updated",
    entity_type: "provider",
    entity_id: id,
    metadata: { status },
  });
  revalidateTag("meta-platform-control");
  refresh();
  return { success: true };
}

export async function saveProviderSecretAction(
  id: string,
  secretConfig: Record<string, string>,
): Promise<Result> {
  const key = process.env.INTEGRATIONS_ENCRYPTION_KEY?.trim();
  if (!key || key.length < 32)
    return { success: false, error: "encryption_unavailable" };
  const { user, db } = await admin();
  const { error } = await db
    .from("platform_service_providers")
    .update({
      encrypted_config: encryptSecret(JSON.stringify(secretConfig)),
    })
    .eq("id", id);
  if (error) return { success: false, error: "save_failed" };
  await db.from("platform_audit_logs").insert({
    actor_id: user.id,
    action: "provider.credentials_rotated",
    entity_type: "provider",
    entity_id: id,
    metadata: {},
  });
  refresh();
  return { success: true };
}

export async function setMarketplaceAppVisibilityAction(
  id: string,
  visibility: "draft" | "private" | "public",
): Promise<Result> {
  const { user, db } = await admin();
  const { error } = await db
    .from("marketplace_apps")
    .update({ visibility })
    .eq("id", id);
  if (error) return { success: false, error: "save_failed" };
  await db.from("platform_audit_logs").insert({
    actor_id: user.id,
    action: "marketplace_app.visibility_updated",
    entity_type: "marketplace_app",
    entity_id: id,
    metadata: { visibility },
  });
  refresh();
  return { success: true };
}

export async function setThemeStatusAction(
  id: string,
  status: "enabled" | "disabled" | "hidden",
): Promise<Result> {
  const { user, db } = await admin();
  const { error } = await db
    .from("platform_theme_catalog")
    .update({ status })
    .eq("id", id);
  if (error) return { success: false, error: "save_failed" };
  await db.from("platform_audit_logs").insert({
    actor_id: user.id,
    action: "theme.status_updated",
    entity_type: "theme",
    entity_id: id,
    metadata: { status },
  });
  refresh();
  return { success: true };
}

export async function setPromotionStatusAction(
  id: string,
  status: "draft" | "active" | "paused" | "expired" | "archived",
): Promise<Result> {
  const { user, db } = await admin();
  const { error } = await db
    .from("platform_promotions")
    .update({ status })
    .eq("id", id);
  if (error) return { success: false, error: "save_failed" };
  await db.from("platform_audit_logs").insert({
    actor_id: user.id,
    action: "promotion.status_updated",
    entity_type: "promotion",
    entity_id: id,
    metadata: { status },
  });
  refresh();
  return { success: true };
}
