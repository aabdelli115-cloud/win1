"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { parseRedirectForm } from "@/features/seo/lib/schema";
import type { RedirectFormValues, SeoActionResult } from "@/features/seo/lib/types";

async function getOwnedStore() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const store = await getMerchantStore(supabase, user.id);
  if (!store) return null;

  return { supabase, store };
}

export async function saveRedirectAction(
  values: RedirectFormValues,
  redirectId?: string,
): Promise<SeoActionResult> {
  const ctx = await getOwnedStore();
  if (!ctx) return { success: false, error: "auth_required" };

  const parsed = parseRedirectForm(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string") fieldErrors[key] = issue.message;
    }
    return { success: false, error: "validation_failed", fieldErrors };
  }

  const { supabase, store } = ctx;
  const v = parsed.data;

  if (redirectId) {
    const { data: existing } = await supabase
      .from("url_redirects")
      .select("*")
      .eq("id", redirectId)
      .eq("store_id", store.id)
      .maybeSingle();

    const { error } = await supabase
      .from("url_redirects")
      .update({
        from_path: v.fromPath,
        to_path: v.toPath,
        status_code: v.statusCode,
        is_active: v.isActive,
      })
      .eq("id", redirectId)
      .eq("store_id", store.id);

    if (error) return { success: false, error: error.message };

    if (existing) {
      await supabase.from("url_redirect_history").insert({
        redirect_id: redirectId,
        store_id: store.id,
        from_path: existing.from_path,
        to_path: existing.to_path,
        status_code: existing.status_code,
        action: "updated",
      });
    }
  } else {
    const { data: created, error } = await supabase
      .from("url_redirects")
      .insert({
        store_id: store.id,
        from_path: v.fromPath,
        to_path: v.toPath,
        status_code: v.statusCode,
        is_active: v.isActive,
      })
      .select("id")
      .single();

    if (error) return { success: false, error: error.message };

    await supabase.from("url_redirect_history").insert({
      redirect_id: created.id,
      store_id: store.id,
      from_path: v.fromPath,
      to_path: v.toPath,
      status_code: v.statusCode,
      action: "created",
    });
  }

  revalidatePath("/dashboard/seo");
  return { success: true };
}

export async function deleteRedirectAction(redirectId: string): Promise<SeoActionResult> {
  const ctx = await getOwnedStore();
  if (!ctx) return { success: false, error: "auth_required" };

  const { supabase, store } = ctx;

  const { data: existing } = await supabase
    .from("url_redirects")
    .select("*")
    .eq("id", redirectId)
    .eq("store_id", store.id)
    .maybeSingle();

  if (existing) {
    await supabase.from("url_redirect_history").insert({
      redirect_id: redirectId,
      store_id: store.id,
      from_path: existing.from_path,
      to_path: existing.to_path,
      status_code: existing.status_code,
      action: "deleted",
    });
  }

  const { error } = await supabase
    .from("url_redirects")
    .delete()
    .eq("id", redirectId)
    .eq("store_id", store.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/dashboard/seo");
  return { success: true };
}

export async function importRedirectsAction(
  csvContent: string,
): Promise<SeoActionResult & { imported?: number }> {
  const ctx = await getOwnedStore();
  if (!ctx) return { success: false, error: "auth_required" };

  const lines = csvContent
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const rows: RedirectFormValues[] = [];
  for (const line of lines) {
    if (line.toLowerCase().startsWith("from")) continue;
    const parts = line.split(",").map((p) => p.trim());
    if (parts.length < 2) continue;

    const fromPath = parts[0];
    const toPath = parts[1];
    const statusCode = parts[2] === "302" ? 302 : 301;

    const parsed = parseRedirectForm({
      fromPath,
      toPath,
      statusCode,
      isActive: true,
    });
    if (parsed.success) rows.push(parsed.data);
  }

  let imported = 0;
  for (const row of rows) {
    const result = await saveRedirectAction(row);
    if (result.success) imported++;
  }

  return { success: true, imported };
}

export async function exportRedirectsAction(): Promise<
  SeoActionResult & { csv?: string }
> {
  const ctx = await getOwnedStore();
  if (!ctx) return { success: false, error: "auth_required" };

  const { supabase, store } = ctx;

  const { data, error } = await supabase
    .from("url_redirects")
    .select("from_path, to_path, status_code, is_active")
    .eq("store_id", store.id)
    .order("created_at", { ascending: false });

  if (error) return { success: false, error: error.message };

  const header = "from_path,to_path,status_code,is_active";
  const rows = (data ?? []).map(
    (r) => `${r.from_path},${r.to_path},${r.status_code},${r.is_active}`,
  );

  return { success: true, csv: [header, ...rows].join("\n") };
}

export async function resolveBrokenLinkAction(linkId: string): Promise<SeoActionResult> {
  const ctx = await getOwnedStore();
  if (!ctx) return { success: false, error: "auth_required" };

  const { supabase, store } = ctx;

  const { error } = await supabase
    .from("seo_broken_links")
    .update({ is_resolved: true })
    .eq("id", linkId)
    .eq("store_id", store.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/dashboard/seo");
  return { success: true };
}
