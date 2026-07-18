import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";

export type MerchantStore = Database["public"]["Tables"]["stores"]["Row"];

export async function getMerchantStore(
  supabase: SupabaseClient<Database>,
  ownerId: string,
): Promise<MerchantStore | null> {
  const { data, error } = await supabase
    .from("stores")
    .select("*")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load store: ${error.message}`);
  }

  return data;
}
