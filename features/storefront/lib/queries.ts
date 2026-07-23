import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import type { ProductRow } from "@/features/products/lib/types";

type Client = SupabaseClient<Database>;

export type StorefrontProduct = Pick<
  ProductRow,
  | "id"
  | "name"
  | "slug"
  | "short_description"
  | "description"
  | "seo_title"
  | "seo_description"
  | "price_amount"
  | "compare_at_price_amount"
  | "cover_image_url"
  | "images"
  | "variants"
  | "status"
  | "inventory_quantity"
  | "track_inventory"
  | "brand"
  | "category"
  | "metadata"
  | "created_at"
  | "published_at"
>;

export type StorefrontCollection = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
};

const productListSelect =
  "id, name, slug, short_description, description, seo_title, seo_description, price_amount, compare_at_price_amount, cover_image_url, images, variants, status, inventory_quantity, track_inventory, brand, category, metadata, created_at, published_at";

export async function getActiveProducts(
  supabase: Client,
  storeId: string,
  options?: { limit?: number },
): Promise<StorefrontProduct[]> {
  let query = supabase
    .from("products")
    .select(productListSelect)
    .eq("store_id", storeId)
    .eq("status", "active")
    .order("updated_at", { ascending: false });

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as StorefrontProduct[];
}

export async function getActiveProductBySlug(
  supabase: Client,
  storeId: string,
  productSlug: string,
): Promise<StorefrontProduct | null> {
  const { data, error } = await supabase
    .from("products")
    .select(productListSelect)
    .eq("store_id", storeId)
    .eq("slug", productSlug)
    .eq("status", "active")
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as StorefrontProduct | null;
}

export async function getStoreCollections(
  supabase: Client,
  storeId: string,
): Promise<StorefrontCollection[]> {
  const { data, error } = await supabase
    .from("collections")
    .select("id, name, slug, description, image_url")
    .eq("store_id", storeId)
    .order("sort_order", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getCollectionBySlug(
  supabase: Client,
  storeId: string,
  collectionSlug: string,
): Promise<StorefrontCollection | null> {
  const { data, error } = await supabase
    .from("collections")
    .select("id, name, slug, description, image_url")
    .eq("store_id", storeId)
    .eq("slug", collectionSlug)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function getCollectionProducts(
  supabase: Client,
  storeId: string,
  collectionId: string,
): Promise<StorefrontProduct[]> {
  const { data: links, error: linksError } = await supabase
    .from("product_collections")
    .select("product_id, position")
    .eq("collection_id", collectionId)
    .order("position", { ascending: true });

  if (linksError) throw new Error(linksError.message);
  if (!links?.length) return [];

  const productIds = links.map((link) => link.product_id);

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select(productListSelect)
    .eq("store_id", storeId)
    .eq("status", "active")
    .in("id", productIds);

  if (productsError) throw new Error(productsError.message);

  const byId = new Map((products ?? []).map((p) => [p.id, p as StorefrontProduct]));
  return productIds
    .map((id) => byId.get(id))
    .filter((p): p is StorefrontProduct => p !== undefined);
}

export function isProductSoldOut(product: Pick<
  StorefrontProduct,
  "track_inventory" | "inventory_quantity"
>): boolean {
  return product.track_inventory && product.inventory_quantity <= 0;
}
