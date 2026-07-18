import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import type { ProductRow } from "@/features/products/lib/types";

type Client = SupabaseClient<Database>;

export async function getProductBySlug(
  supabase: Client,
  storeId: string,
  productSlug: string,
): Promise<ProductRow | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", storeId)
    .eq("slug", productSlug)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
