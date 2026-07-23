"use server";

import { z } from "zod";
import type { Database } from "@/infrastructure/supabase/database.types";
import { getOwnedStoreContext } from "@/features/apps/lib/store-context";
import { revalidateAppsPaths } from "@/features/apps/lib/revalidate";
import { MARKETPLACE_CATEGORIES } from "@/features/apps/lib/constants";
import type { AppActionResult, MarketplaceAppCategory } from "@/features/apps/lib/types";

const createDeveloperSchema = z.object({
  companyName: z.string().min(2).max(120),
  slug: z
    .string()
    .min(3)
    .max(63)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  website: z.string().url().optional().or(z.literal("")),
  supportEmail: z.string().email().optional().or(z.literal("")),
});

const createAppSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z
    .string()
    .min(3)
    .max(63)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  shortDescription: z.string().min(10).max(200),
  description: z.string().min(20).max(5000),
  category: z.enum(MARKETPLACE_CATEGORIES as [string, ...string[]]),
  logoKey: z.string().min(1),
  visibility: z.enum(["draft", "private", "public"]),
  pricingType: z.enum(["free", "paid", "subscription", "one_time", "usage_based"]),
  version: z.string().min(1).max(20),
  changelog: z.string().max(2000).optional(),
});

export async function registerDeveloperAction(
  input: z.infer<typeof createDeveloperSchema>,
): Promise<AppActionResult<{ developerId: string }>> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const parsed = createDeveloperSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "validation_failed" };
  }

  const { data, error } = await ctx.supabase
    .from("marketplace_developers")
    .insert({
      profile_id: ctx.userId,
      company_name: parsed.data.companyName,
      slug: parsed.data.slug,
      website: parsed.data.website || null,
      support_email: parsed.data.supportEmail || null,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { success: false, error: "already_registered" };
    }
    return { success: false, error: "save_failed" };
  }

  revalidateAppsPaths();
  return { success: true, data: { developerId: data.id } };
}

export async function createDeveloperAppAction(
  input: z.infer<typeof createAppSchema>,
): Promise<AppActionResult<{ appId: string }>> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const parsed = createAppSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "validation_failed" };
  }

  const { data: developer } = await ctx.supabase
    .from("marketplace_developers")
    .select("id")
    .eq("profile_id", ctx.userId)
    .maybeSingle();

  if (!developer) {
    return { success: false, error: "developer_required" };
  }

  const { data: app, error: appError } = await ctx.supabase
    .from("marketplace_apps")
    .insert({
      developer_id: developer.id,
      slug: parsed.data.slug,
      name: parsed.data.name,
      short_description: parsed.data.shortDescription,
      description: parsed.data.description,
      category: parsed.data.category as Database["public"]["Enums"]["marketplace_app_category"],
      logo_key: parsed.data.logoKey,
      visibility: parsed.data.visibility,
      pricing_type: parsed.data.pricingType,
      published_at:
        parsed.data.visibility === "public" ? new Date().toISOString() : null,
    })
    .select("id")
    .single();

  if (appError || !app) {
    return { success: false, error: "save_failed" };
  }

  await ctx.supabase.from("marketplace_app_versions").insert({
    app_id: app.id,
    version: parsed.data.version,
    changelog: parsed.data.changelog ?? "Initial release",
    release_notes: parsed.data.changelog ?? "Initial release",
    is_latest: true,
  });

  revalidateAppsPaths();
  return { success: true, data: { appId: app.id } };
}

export async function publishDeveloperAppAction(
  appId: string,
): Promise<AppActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { data: developer } = await ctx.supabase
    .from("marketplace_developers")
    .select("id")
    .eq("profile_id", ctx.userId)
    .maybeSingle();

  if (!developer) {
    return { success: false, error: "developer_required" };
  }

  const { error } = await ctx.supabase
    .from("marketplace_apps")
    .update({
      visibility: "public",
      published_at: new Date().toISOString(),
    })
    .eq("id", appId)
    .eq("developer_id", developer.id);

  if (error) {
    return { success: false, error: "publish_failed" };
  }

  revalidateAppsPaths();
  return { success: true, data: undefined };
}

export async function createAppVersionAction(
  appId: string,
  version: string,
  changelog: string,
): Promise<AppActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { data: developer } = await ctx.supabase
    .from("marketplace_developers")
    .select("id")
    .eq("profile_id", ctx.userId)
    .maybeSingle();

  if (!developer) {
    return { success: false, error: "developer_required" };
  }

  const { data: app } = await ctx.supabase
    .from("marketplace_apps")
    .select("id")
    .eq("id", appId)
    .eq("developer_id", developer.id)
    .maybeSingle();

  if (!app) {
    return { success: false, error: "not_found" };
  }

  await ctx.supabase
    .from("marketplace_app_versions")
    .update({ is_latest: false })
    .eq("app_id", appId);

  const { error } = await ctx.supabase.from("marketplace_app_versions").insert({
    app_id: appId,
    version,
    changelog,
    release_notes: changelog,
    is_latest: true,
  });

  if (error) {
    return { success: false, error: "save_failed" };
  }

  revalidateAppsPaths();
  return { success: true, data: undefined };
}
