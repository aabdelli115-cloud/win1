import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import { parseThemeConfig, parseThemePreset } from "./schema";
import { createDefaultThemeConfig } from "./presets";
import type { StoreThemeRow, ThemeConfig, ThemePreset } from "./types";

type Supabase = SupabaseClient<Database>;

function rowToTheme(row: {
  id: string;
  store_id: string;
  name: string;
  slug: string;
  is_active: boolean;
  is_system: boolean;
  preset: string | null;
  config: unknown;
  created_at: string;
  updated_at: string;
}): StoreThemeRow {
  const preset = parseThemePreset(row.preset);
  return {
    id: row.id,
    store_id: row.store_id,
    name: row.name,
    slug: row.slug,
    is_active: row.is_active,
    is_system: row.is_system,
    preset,
    config: parseThemeConfig(row.config, preset ?? "default"),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function getStoreThemes(
  supabase: Supabase,
  storeId: string,
): Promise<StoreThemeRow[]> {
  const { data, error } = await supabase
    .from("store_themes")
    .select("*")
    .eq("store_id", storeId)
    .order("is_active", { ascending: false })
    .order("created_at", { ascending: true });

  if (error || !data) return [];
  return data.map(rowToTheme);
}

export async function getStoreThemeById(
  supabase: Supabase,
  storeId: string,
  themeId: string,
): Promise<StoreThemeRow | null> {
  const { data, error } = await supabase
    .from("store_themes")
    .select("*")
    .eq("store_id", storeId)
    .eq("id", themeId)
    .maybeSingle();

  if (error || !data) return null;
  return rowToTheme(data);
}

export async function getActiveStoreTheme(
  supabase: Supabase,
  storeId: string,
): Promise<StoreThemeRow | null> {
  const { data, error } = await supabase
    .from("store_themes")
    .select("*")
    .eq("store_id", storeId)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !data) return null;
  return rowToTheme(data);
}

export async function ensureDefaultTheme(
  supabase: Supabase,
  storeId: string,
  storeThemeSlug?: string,
): Promise<StoreThemeRow | null> {
  const existing = await getActiveStoreTheme(supabase, storeId);
  if (existing) return existing;

  const preset = parseThemePreset(storeThemeSlug) ?? "default";
  const config = createDefaultThemeConfig(preset);

  const { data, error } = await supabase
    .from("store_themes")
    .insert({
      store_id: storeId,
      name: "Default Theme",
      slug: "default",
      is_active: true,
      is_system: true,
      preset,
      config: config as unknown as Database["public"]["Tables"]["store_themes"]["Insert"]["config"],
    })
    .select("*")
    .single();

  if (error || !data) return null;
  return rowToTheme(data);
}

export async function getPublicStoreTheme(
  supabase: Supabase,
  storeId: string,
): Promise<{ config: ThemeConfig; preset: ThemePreset | null } | null> {
  const theme = await getActiveStoreTheme(supabase, storeId);
  if (!theme) return null;
  return { config: theme.config, preset: theme.preset };
}

export function themeRowToExport(theme: StoreThemeRow) {
  return {
    version: theme.config.version,
    name: theme.name,
    preset: theme.preset,
    config: theme.config,
    exportedAt: new Date().toISOString(),
  };
}
