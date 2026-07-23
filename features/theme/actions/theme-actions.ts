"use server";

import { revalidatePath } from "next/cache";
import type { Json } from "@/infrastructure/supabase/database.types";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import {
  parseThemeConfig,
  parseThemePreset,
  slugifyThemeName,
  validateCustomCss,
  validateCustomJs,
  validateThemeConfig,
} from "@/features/theme/lib/schema";
import { createDefaultThemeConfig } from "@/features/theme/lib/presets";
import { themeRowToExport } from "@/features/theme/lib/queries";
import type {
  ThemeActionResult,
  ThemeConfig,
  ThemeExportPayload,
  ThemeImportResult,
  ThemePreset,
  ThemeSaveResult,
} from "@/features/theme/lib/types";
import { THEME_CONFIG_VERSION } from "@/features/theme/lib/types";

type OwnedStoreContext =
  | {
      supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
      store: NonNullable<Awaited<ReturnType<typeof getMerchantStore>>>;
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

  return { supabase, store };
}

function revalidateThemePaths() {
  revalidatePath("/dashboard/theme");
  revalidatePath("/[locale]/dashboard/theme", "page");
}

function revalidateCustomizerPaths(themeId: string) {
  revalidatePath(`/dashboard/theme/${themeId}/customize`);
  revalidatePath("/[locale]/dashboard/theme/[themeId]/customize", "page");
  revalidateThemePaths();
}

async function uniqueSlug(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  storeId: string,
  baseSlug: string,
  excludeId?: string,
): Promise<string> {
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    let query = supabase
      .from("store_themes")
      .select("id")
      .eq("store_id", storeId)
      .eq("slug", slug);

    if (excludeId) {
      query = query.neq("id", excludeId);
    }

    const { data } = await query.maybeSingle();
    if (!data) return slug;

    counter += 1;
    slug = `${baseSlug}-${counter}`;
  }
}

export async function createThemeAction(
  name: string,
  preset: ThemePreset = "modern",
): Promise<ThemeActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { supabase, store } = ctx;
  const trimmedName = name.trim() || "Custom Theme";
  const slug = await uniqueSlug(supabase, store.id, slugifyThemeName(trimmedName));
  const config = createDefaultThemeConfig(preset);

  const { data, error } = await supabase
    .from("store_themes")
    .insert({
      store_id: store.id,
      name: trimmedName,
      slug,
      is_active: false,
      is_system: false,
      preset,
      config: config as unknown as Json,
    })
    .select("id")
    .single();

  if (error || !data) return { success: false, error: "save_failed" };

  revalidateThemePaths();
  return { success: true, themeId: data.id };
}

export async function activateThemeAction(themeId: string): Promise<ThemeActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { supabase, store } = ctx;

  const { data: theme } = await supabase
    .from("store_themes")
    .select("id")
    .eq("store_id", store.id)
    .eq("id", themeId)
    .maybeSingle();

  if (!theme) return { success: false, error: "theme_not_found" };

  const { error: deactivateError } = await supabase
    .from("store_themes")
    .update({ is_active: false })
    .eq("store_id", store.id)
    .eq("is_active", true);

  if (deactivateError) return { success: false, error: "activate_failed" };

  const { error: activateError } = await supabase
    .from("store_themes")
    .update({ is_active: true })
    .eq("id", themeId)
    .eq("store_id", store.id);

  if (activateError) return { success: false, error: "activate_failed" };

  revalidateThemePaths();
  return { success: true };
}

export async function duplicateThemeAction(themeId: string): Promise<ThemeActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { supabase, store } = ctx;

  const { data: source } = await supabase
    .from("store_themes")
    .select("*")
    .eq("store_id", store.id)
    .eq("id", themeId)
    .maybeSingle();

  if (!source) return { success: false, error: "theme_not_found" };

  const copyName = `${source.name} (Copy)`;
  const slug = await uniqueSlug(supabase, store.id, slugifyThemeName(copyName));

  const { data, error } = await supabase
    .from("store_themes")
    .insert({
      store_id: store.id,
      name: copyName,
      slug,
      is_active: false,
      is_system: false,
      preset: source.preset,
      config: source.config,
    })
    .select("id")
    .single();

  if (error || !data) return { success: false, error: "duplicate_failed" };

  revalidateThemePaths();
  return { success: true, themeId: data.id };
}

export async function deleteThemeAction(themeId: string): Promise<ThemeActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { supabase, store } = ctx;

  const { data: theme } = await supabase
    .from("store_themes")
    .select("is_active, is_system")
    .eq("store_id", store.id)
    .eq("id", themeId)
    .maybeSingle();

  if (!theme) return { success: false, error: "theme_not_found" };
  if (theme.is_system) return { success: false, error: "cannot_delete_system" };
  if (theme.is_active) return { success: false, error: "cannot_delete_active" };

  const { error } = await supabase
    .from("store_themes")
    .delete()
    .eq("id", themeId)
    .eq("store_id", store.id);

  if (error) return { success: false, error: "delete_failed" };

  revalidateThemePaths();
  return { success: true };
}

export async function saveThemeConfigAction(
  themeId: string,
  config: ThemeConfig,
): Promise<ThemeSaveResult> {
  const validation = validateThemeConfig(config);
  if (!validation.ok) return { success: false, error: validation.error };

  const cssCheck = validateCustomCss(config.customCss);
  if (!cssCheck.ok) return { success: false, error: cssCheck.error };

  const jsCheck = validateCustomJs(config.customJs);
  if (!jsCheck.ok) return { success: false, error: jsCheck.error };

  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { supabase, store } = ctx;

  const { error } = await supabase
    .from("store_themes")
    .update({
      config: config as unknown as Json,
    })
    .eq("id", themeId)
    .eq("store_id", store.id);

  if (error) return { success: false, error: "save_failed" };

  revalidateCustomizerPaths(themeId);
  return { success: true };
}

export async function exportThemeAction(
  themeId: string,
): Promise<{ success: true; payload: ThemeExportPayload } | { success: false; error: string }> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { supabase, store } = ctx;

  const { data: theme } = await supabase
    .from("store_themes")
    .select("*")
    .eq("store_id", store.id)
    .eq("id", themeId)
    .maybeSingle();

  if (!theme) return { success: false, error: "theme_not_found" };

  const preset = parseThemePreset(theme.preset);
  const parsed = {
    id: theme.id,
    store_id: theme.store_id,
    name: theme.name,
    slug: theme.slug,
    is_active: theme.is_active,
    is_system: theme.is_system,
    preset,
    config: parseThemeConfig(theme.config, preset ?? "default"),
    created_at: theme.created_at,
    updated_at: theme.updated_at,
  };

  return { success: true, payload: themeRowToExport(parsed) };
}

export async function importThemeAction(
  jsonPayload: string,
): Promise<ThemeImportResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonPayload);
  } catch {
    return { success: false, error: "invalid_import" };
  }

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("config" in parsed) ||
    !("name" in parsed)
  ) {
    return { success: false, error: "invalid_import" };
  }

  const payload = parsed as ThemeExportPayload;
  if (payload.version !== THEME_CONFIG_VERSION) {
    return { success: false, error: "invalid_import" };
  }

  const config = parseThemeConfig(payload.config, payload.preset ?? "default");
  const validation = validateThemeConfig(config);
  if (!validation.ok) return { success: false, error: "invalid_config" };

  const { supabase, store } = ctx;
  const name = String(payload.name).trim() || "Imported Theme";
  const slug = await uniqueSlug(supabase, store.id, slugifyThemeName(name));

  const { data, error } = await supabase
    .from("store_themes")
    .insert({
      store_id: store.id,
      name,
      slug,
      is_active: false,
      is_system: false,
      preset: payload.preset,
      config: config as unknown as Json,
    })
    .select("id")
    .single();

  if (error || !data) return { success: false, error: "import_failed" };

  revalidateThemePaths();
  return { success: true, themeId: data.id };
}

export async function renameThemeAction(
  themeId: string,
  name: string,
): Promise<ThemeActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const trimmed = name.trim();
  if (!trimmed) return { success: false, error: "save_failed" };

  const { supabase, store } = ctx;

  const { error } = await supabase
    .from("store_themes")
    .update({ name: trimmed })
    .eq("id", themeId)
    .eq("store_id", store.id);

  if (error) return { success: false, error: "save_failed" };

  revalidateCustomizerPaths(themeId);
  return { success: true };
}
