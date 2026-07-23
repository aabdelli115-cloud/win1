"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import type {
  Database,
  Json,
} from "@/infrastructure/supabase/database.types";
import { buildTemplateDocument } from "@/features/pages/lib/templates";
import {
  createPageSchema,
  pageDocumentSchema,
  pageSeoSchema,
  publishPageSchema,
  updatePageSchema,
} from "@/features/pages/lib/schema";
import {
  ensurePageSlug,
  isValidPageSlug,
  withPageSlugSuffix,
} from "@/features/pages/lib/slug";
import type {
  LandingPageDetail,
  PageActionResult,
  TemplateId,
} from "@/features/pages/lib/types";

type OwnedStoreContext =
  | {
      supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
      store: NonNullable<Awaited<ReturnType<typeof getMerchantStore>>>;
      user: { id: string };
    }
  | { error: "auth_required" | "store_not_found" };

async function getOwnedStoreContext(): Promise<OwnedStoreContext> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "auth_required" };

  const store = await getMerchantStore(supabase, user.id);
  if (!store) return { error: "store_not_found" };

  return { supabase, store, user };
}

async function resolveUniquePageSlug(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  storeId: string,
  nameOrSlug: string,
  excludeId?: string,
): Promise<string | null> {
  const base = ensurePageSlug(nameOrSlug);
  const candidates = [
    base,
    ...Array.from({ length: 8 }, (_, i) =>
      withPageSlugSuffix(base, String(i + 2)),
    ),
  ];

  for (const candidate of candidates) {
    if (!isValidPageSlug(candidate)) continue;

    let query = supabase
      .from("landing_pages")
      .select("id")
      .eq("store_id", storeId)
      .eq("slug", candidate);

    if (excludeId) query = query.neq("id", excludeId);

    const { data } = await query.maybeSingle();
    if (!data) return candidate;
  }

  return null;
}

async function createRevision(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  page: LandingPageDetail,
  userId: string,
  label: string,
): Promise<void> {
  await supabase.from("landing_page_revisions").insert({
    page_id: page.id,
    store_id: page.store_id,
    label,
    document: page.document,
    seo: page.seo,
    created_by: userId,
  });
}

function revalidatePagePaths(storeSlug: string, pageSlug?: string) {
  revalidatePath("/dashboard/pages");
  if (pageSlug) {
    revalidatePath(`/stores/${storeSlug}/p/${pageSlug}`);
  }
}

export async function createLandingPageAction(input: {
  name: string;
  templateId?: TemplateId;
}): Promise<PageActionResult<{ id: string }>> {
  const parsed = createPageSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "invalid_input" };
  }

  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const slug = await resolveUniquePageSlug(
    ctx.supabase,
    ctx.store.id,
    parsed.data.name,
  );
  if (!slug) return { success: false, error: "slug_conflict" };

  const document = parsed.data.templateId
    ? buildTemplateDocument(parsed.data.templateId)
    : buildTemplateDocument("product_landing");

  const seo = {
    metaTitle: parsed.data.name,
    slug,
  };

  const { data, error } = await ctx.supabase
    .from("landing_pages")
    .insert({
      store_id: ctx.store.id,
      name: parsed.data.name,
      slug,
      document: document as unknown as Json,
      seo: seo as unknown as Json,
      status: "draft",
    })
    .select("id, slug")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "create_failed" };
  }

  revalidatePagePaths(ctx.store.slug, data.slug);
  return { success: true, data: { id: data.id } };
}

export async function updateLandingPageAction(
  input: unknown,
): Promise<PageActionResult> {
  const parsed = updatePageSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "invalid_input" };
  }

  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { data: existing } = await ctx.supabase
    .from("landing_pages")
    .select("*")
    .eq("store_id", ctx.store.id)
    .eq("id", parsed.data.pageId)
    .maybeSingle();

  if (!existing) return { success: false, error: "not_found" };

  const patch: Database["public"]["Tables"]["landing_pages"]["Update"] = {};

  if (parsed.data.name) patch.name = parsed.data.name;

  if (parsed.data.slug) {
    const unique = await resolveUniquePageSlug(
      ctx.supabase,
      ctx.store.id,
      parsed.data.slug,
      parsed.data.pageId,
    );
    if (!unique) return { success: false, error: "slug_conflict" };
    patch.slug = unique;
  }

  if (parsed.data.document) {
    const docParsed = pageDocumentSchema.safeParse(parsed.data.document);
    if (!docParsed.success) return { success: false, error: "invalid_document" };
    patch.document = docParsed.data as unknown as Json;
  }

  if (parsed.data.seo) {
    const seoParsed = pageSeoSchema.safeParse(parsed.data.seo);
    if (!seoParsed.success) return { success: false, error: "invalid_seo" };
    patch.seo = seoParsed.data as unknown as Json;
  }

  if (parsed.data.status) patch.status = parsed.data.status;
  if (parsed.data.scheduledAt !== undefined) {
    patch.scheduled_at = parsed.data.scheduledAt;
  }

  const { data: updated, error } = await ctx.supabase
    .from("landing_pages")
    .update(patch)
    .eq("id", parsed.data.pageId)
    .eq("store_id", ctx.store.id)
    .select("*")
    .single();

  if (error || !updated) {
    return { success: false, error: error?.message ?? "update_failed" };
  }

  await createRevision(ctx.supabase, updated, ctx.user.id, "Auto save");

  revalidatePagePaths(ctx.store.slug, updated.slug);
  return { success: true };
}

export async function publishLandingPageAction(
  input: unknown,
): Promise<PageActionResult> {
  const parsed = publishPageSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "invalid_input" };
  }

  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const scheduledAt = parsed.data.scheduledAt ?? null;
  const status = scheduledAt ? "scheduled" : "published";
  const now = new Date().toISOString();

  const { data: updated, error } = await ctx.supabase
    .from("landing_pages")
    .update({
      status,
      scheduled_at: scheduledAt,
      published_at: scheduledAt ? null : now,
    })
    .eq("id", parsed.data.pageId)
    .eq("store_id", ctx.store.id)
    .select("*")
    .single();

  if (error || !updated) {
    return { success: false, error: error?.message ?? "publish_failed" };
  }

  await createRevision(ctx.supabase, updated, ctx.user.id, "Published");

  revalidatePagePaths(ctx.store.slug, updated.slug);
  return { success: true };
}

export async function unpublishLandingPageAction(
  pageId: string,
): Promise<PageActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { data: updated, error } = await ctx.supabase
    .from("landing_pages")
    .update({ status: "unpublished", scheduled_at: null })
    .eq("id", pageId)
    .eq("store_id", ctx.store.id)
    .select("slug")
    .single();

  if (error || !updated) {
    return { success: false, error: error?.message ?? "unpublish_failed" };
  }

  revalidatePagePaths(ctx.store.slug, updated.slug);
  return { success: true };
}

export async function draftLandingPageAction(
  pageId: string,
): Promise<PageActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { data: updated, error } = await ctx.supabase
    .from("landing_pages")
    .update({ status: "draft", scheduled_at: null })
    .eq("id", pageId)
    .eq("store_id", ctx.store.id)
    .select("slug")
    .single();

  if (error || !updated) {
    return { success: false, error: error?.message ?? "draft_failed" };
  }

  revalidatePagePaths(ctx.store.slug, updated.slug);
  return { success: true };
}

export async function duplicateLandingPageAction(
  pageId: string,
): Promise<PageActionResult<{ id: string }>> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { data: source } = await ctx.supabase
    .from("landing_pages")
    .select("*")
    .eq("store_id", ctx.store.id)
    .eq("id", pageId)
    .maybeSingle();

  if (!source) return { success: false, error: "not_found" };

  const slug = await resolveUniquePageSlug(
    ctx.supabase,
    ctx.store.id,
    `${source.slug}-copy`,
  );
  if (!slug) return { success: false, error: "slug_conflict" };

  const { data, error } = await ctx.supabase
    .from("landing_pages")
    .insert({
      store_id: ctx.store.id,
      name: `${source.name} (copy)`,
      slug,
      document: source.document,
      seo: source.seo,
      status: "draft",
    })
    .select("id, slug")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "duplicate_failed" };
  }

  revalidatePagePaths(ctx.store.slug, data.slug);
  return { success: true, data: { id: data.id } };
}

export async function deleteLandingPageAction(
  pageId: string,
): Promise<PageActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { error } = await ctx.supabase
    .from("landing_pages")
    .delete()
    .eq("id", pageId)
    .eq("store_id", ctx.store.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePagePaths(ctx.store.slug);
  return { success: true };
}

export async function restoreRevisionAction(
  pageId: string,
  revisionId: string,
): Promise<PageActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { data: revision } = await ctx.supabase
    .from("landing_page_revisions")
    .select("*")
    .eq("id", revisionId)
    .eq("page_id", pageId)
    .eq("store_id", ctx.store.id)
    .maybeSingle();

  if (!revision) return { success: false, error: "revision_not_found" };

  const { data: updated, error } = await ctx.supabase
    .from("landing_pages")
    .update({
      document: revision.document,
      seo: revision.seo,
    })
    .eq("id", pageId)
    .eq("store_id", ctx.store.id)
    .select("*")
    .single();

  if (error || !updated) {
    return { success: false, error: error?.message ?? "restore_failed" };
  }

  await createRevision(ctx.supabase, updated, ctx.user.id, "Restored version");

  revalidatePagePaths(ctx.store.slug, updated.slug);
  return { success: true };
}
