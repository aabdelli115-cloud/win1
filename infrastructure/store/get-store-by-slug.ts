import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";

export type StoreBySlug = Pick<
  Database["public"]["Tables"]["stores"]["Row"],
  "id" | "name" | "slug" | "status" | "logo_url" | "description"
>;

export async function getStoreBySlug(
  supabase: SupabaseClient<Database>,
  slug: string,
): Promise<StoreBySlug | null> {
  const { data, error } = await supabase
    .from("stores")
    .select("id, name, slug, status, logo_url, description")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load store: ${error.message}`);
  }

  return data;
}
