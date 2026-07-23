"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import type { Json } from "@/infrastructure/supabase/database.types";
import {
  globalComponentSchema,
  mediaFolderSchema,
  pageSectionSchema,
  saveSectionSchema,
} from "@/features/pages/lib/schema";
import type { GlobalComponentType, PageActionResult } from "@/features/pages/lib/types";

async function getStoreContext() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const store = await getMerchantStore(supabase, user.id);
  if (!store) return null;
  return { supabase, store, user };
}

export async function saveSectionToLibraryAction(input: {
  name: string;
  section: unknown;
}): Promise<PageActionResult<{ id: string }>> {
  const parsed = saveSectionSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "invalid_input" };

  const ctx = await getStoreContext();
  if (!ctx) return { success: false, error: "auth_required" };

  const { data, error } = await ctx.supabase
    .from("landing_page_saved_sections")
    .insert({
      store_id: ctx.store.id,
      name: parsed.data.name,
      section: parsed.data.section as unknown as Json,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "save_failed" };
  }

  revalidatePath("/dashboard/pages");
  return { success: true, data: { id: data.id } };
}

export async function deleteSavedSectionAction(
  sectionId: string,
): Promise<PageActionResult> {
  const ctx = await getStoreContext();
  if (!ctx) return { success: false, error: "auth_required" };

  const { error } = await ctx.supabase
    .from("landing_page_saved_sections")
    .delete()
    .eq("id", sectionId)
    .eq("store_id", ctx.store.id);

  if (error) return { success: false, error: error.message };
  revalidatePath("/dashboard/pages");
  return { success: true };
}

export async function upsertGlobalComponentAction(input: {
  componentType: GlobalComponentType;
  enabled: boolean;
  config: Record<string, unknown>;
}): Promise<PageActionResult> {
  const parsed = globalComponentSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "invalid_input" };

  const ctx = await getStoreContext();
  if (!ctx) return { success: false, error: "auth_required" };

  const { error } = await ctx.supabase
    .from("landing_page_global_components")
    .upsert(
      {
        store_id: ctx.store.id,
        component_type: parsed.data.componentType,
        enabled: parsed.data.enabled,
        config: parsed.data.config as unknown as Json,
      },
      { onConflict: "store_id,component_type" },
    );

  if (error) return { success: false, error: error.message };
  revalidatePath("/dashboard/pages");
  return { success: true };
}

export async function createMediaFolderAction(input: {
  name: string;
  parentId?: string | null;
}): Promise<PageActionResult<{ id: string }>> {
  const parsed = mediaFolderSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "invalid_input" };

  const ctx = await getStoreContext();
  if (!ctx) return { success: false, error: "auth_required" };

  const { data, error } = await ctx.supabase
    .from("landing_page_media_folders")
    .insert({
      store_id: ctx.store.id,
      name: parsed.data.name,
      parent_id: parsed.data.parentId ?? null,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "create_failed" };
  }

  revalidatePath("/dashboard/pages");
  return { success: true, data: { id: data.id } };
}

export async function deleteMediaFolderAction(
  folderId: string,
): Promise<PageActionResult> {
  const ctx = await getStoreContext();
  if (!ctx) return { success: false, error: "auth_required" };

  const { error } = await ctx.supabase
    .from("landing_page_media_folders")
    .delete()
    .eq("id", folderId)
    .eq("store_id", ctx.store.id);

  if (error) return { success: false, error: error.message };
  revalidatePath("/dashboard/pages");
  return { success: true };
}

export async function registerMediaAction(input: {
  name: string;
  storagePath: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  folderId?: string | null;
  altText?: string;
  width?: number;
  height?: number;
}): Promise<PageActionResult<{ id: string }>> {
  const ctx = await getStoreContext();
  if (!ctx) return { success: false, error: "auth_required" };

  const { data, error } = await ctx.supabase
    .from("landing_page_media")
    .insert({
      store_id: ctx.store.id,
      folder_id: input.folderId ?? null,
      name: input.name,
      storage_path: input.storagePath,
      url: input.url,
      mime_type: input.mimeType,
      size_bytes: input.sizeBytes,
      alt_text: input.altText ?? null,
      width: input.width ?? null,
      height: input.height ?? null,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "register_failed" };
  }

  revalidatePath("/dashboard/pages");
  return { success: true, data: { id: data.id } };
}

export async function deleteMediaAction(
  mediaId: string,
): Promise<PageActionResult> {
  const ctx = await getStoreContext();
  if (!ctx) return { success: false, error: "auth_required" };

  const { data: media } = await ctx.supabase
    .from("landing_page_media")
    .select("storage_path")
    .eq("id", mediaId)
    .eq("store_id", ctx.store.id)
    .maybeSingle();

  if (!media) return { success: false, error: "not_found" };

  await ctx.supabase.storage.from("page-assets").remove([media.storage_path]);

  const { error } = await ctx.supabase
    .from("landing_page_media")
    .delete()
    .eq("id", mediaId)
    .eq("store_id", ctx.store.id);

  if (error) return { success: false, error: error.message };
  revalidatePath("/dashboard/pages");
  return { success: true };
}

export async function replaceMediaAction(input: {
  mediaId: string;
  name: string;
  storagePath: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  altText?: string;
  width?: number;
  height?: number;
}): Promise<PageActionResult> {
  const ctx = await getStoreContext();
  if (!ctx) return { success: false, error: "auth_required" };

  const { data: existing } = await ctx.supabase
    .from("landing_page_media")
    .select("storage_path")
    .eq("id", input.mediaId)
    .eq("store_id", ctx.store.id)
    .maybeSingle();

  if (!existing) return { success: false, error: "not_found" };

  await ctx.supabase.storage.from("page-assets").remove([existing.storage_path]);

  const { error } = await ctx.supabase
    .from("landing_page_media")
    .update({
      name: input.name,
      storage_path: input.storagePath,
      url: input.url,
      mime_type: input.mimeType,
      size_bytes: input.sizeBytes,
      alt_text: input.altText ?? null,
      width: input.width ?? null,
      height: input.height ?? null,
    })
    .eq("id", input.mediaId)
    .eq("store_id", ctx.store.id);

  if (error) return { success: false, error: error.message };
  revalidatePath("/dashboard/pages");
  return { success: true };
}

export async function insertSavedSectionAction(input: {
  savedSectionId: string;
}): Promise<PageActionResult<{ section: unknown }>> {
  const ctx = await getStoreContext();
  if (!ctx) return { success: false, error: "auth_required" };

  const { data } = await ctx.supabase
    .from("landing_page_saved_sections")
    .select("section")
    .eq("id", input.savedSectionId)
    .eq("store_id", ctx.store.id)
    .maybeSingle();

  if (!data) return { success: false, error: "not_found" };

  const parsed = pageSectionSchema.safeParse(data.section);
  if (!parsed.success) return { success: false, error: "invalid_section" };

  return { success: true, data: { section: parsed.data } };
}
