"use server";

import { z } from "zod";
import { getOwnedStoreContext } from "@/features/apps/lib/store-context";
import { revalidateAppsPaths } from "@/features/apps/lib/revalidate";
import type { AppActionResult } from "@/features/apps/lib/types";

const reviewSchema = z.object({
  appId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).optional(),
  body: z.string().min(10).max(2000),
});

export async function submitAppReviewAction(
  input: z.infer<typeof reviewSchema>,
): Promise<AppActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "validation_failed" };
  }

  const { data: installation } = await ctx.supabase
    .from("store_installed_apps")
    .select("id")
    .eq("store_id", ctx.store.id)
    .eq("app_id", parsed.data.appId)
    .eq("status", "active")
    .maybeSingle();

  if (!installation) {
    return { success: false, error: "not_installed" };
  }

  const { error } = await ctx.supabase.from("marketplace_app_reviews").upsert(
    {
      app_id: parsed.data.appId,
      store_id: ctx.store.id,
      profile_id: ctx.userId,
      rating: parsed.data.rating,
      title: parsed.data.title ?? null,
      body: parsed.data.body,
      status: "approved",
    },
    { onConflict: "app_id,store_id" },
  );

  if (error) {
    return { success: false, error: "save_failed" };
  }

  revalidateAppsPaths();
  return { success: true, data: undefined };
}

export async function toggleFavoriteAction(
  appId: string,
): Promise<AppActionResult<{ favorited: boolean }>> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { data: existing } = await ctx.supabase
    .from("marketplace_app_favorites")
    .select("id")
    .eq("store_id", ctx.store.id)
    .eq("app_id", appId)
    .maybeSingle();

  if (existing) {
    await ctx.supabase
      .from("marketplace_app_favorites")
      .delete()
      .eq("id", existing.id);

    revalidateAppsPaths();
    return { success: true, data: { favorited: false } };
  }

  const { error } = await ctx.supabase.from("marketplace_app_favorites").insert({
    store_id: ctx.store.id,
    app_id: appId,
  });

  if (error) {
    return { success: false, error: "save_failed" };
  }

  revalidateAppsPaths();
  return { success: true, data: { favorited: true } };
}

export async function quickInstallFavoriteAction(
  appId: string,
): Promise<AppActionResult<{ installationId: string }>> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { data: app } = await ctx.supabase
    .from("marketplace_apps")
    .select("slug")
    .eq("id", appId)
    .maybeSingle();

  if (!app) {
    return { success: false, error: "app_not_found" };
  }

  const { installAppAction } = await import(
    "@/features/apps/actions/install-actions"
  );
  return installAppAction(app.slug);
}
