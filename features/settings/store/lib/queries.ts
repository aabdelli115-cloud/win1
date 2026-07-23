import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import { mapStoreSettingsToForm } from "@/features/settings/store/lib/form-defaults";
import type { StoreSettingsData } from "@/features/settings/store/lib/types";

type Client = SupabaseClient<Database>;

export async function getStoreSettings(
  supabase: Client,
  storeId: string,
): Promise<StoreSettingsData | null> {
  const { data: store, error: storeError } = await supabase
    .from("stores")
    .select("*")
    .eq("id", storeId)
    .maybeSingle();

  if (storeError) {
    throw new Error(`Failed to load store: ${storeError.message}`);
  }

  if (!store) {
    return null;
  }

  const { data: settings, error: settingsError } = await supabase
    .from("store_settings")
    .select("*")
    .eq("store_id", storeId)
    .maybeSingle();

  if (settingsError) {
    throw new Error(`Failed to load store settings: ${settingsError.message}`);
  }

  return {
    storeId: store.id,
    storeSlug: store.slug,
    values: mapStoreSettingsToForm(store, settings),
  };
}
