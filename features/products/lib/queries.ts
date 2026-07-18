import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import {
  DEFAULT_PRODUCT_PAGE_SIZE,
} from "@/features/products/lib/constants";
import type {
  ProductListFilters,
  ProductListItem,
  ProductListResult,
  ProductRow,
} from "@/features/products/lib/types";

type Client = SupabaseClient<Database>;

const LIST_SELECT =
  "id, name, slug, sku, category, brand, cover_image_url, price_amount, inventory_quantity, track_inventory, low_stock_threshold, status, created_at, updated_at" as const;

export async function listProducts(
  supabase: Client,
  storeId: string,
  filters: ProductListFilters = {},
): Promise<ProductListResult> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? DEFAULT_PRODUCT_PAGE_SIZE;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const sortBy = filters.sortBy ?? "created_at";
  const ascending = (filters.sortDir ?? "desc") === "asc";

  let query = supabase
    .from("products")
    .select(LIST_SELECT, { count: "exact" })
    .eq("store_id", storeId);

  if (filters.search?.trim()) {
    const q = filters.search.trim();
    query = query.or(
      `name.ilike.%${q}%,sku.ilike.%${q}%,category.ilike.%${q}%,brand.ilike.%${q}%`,
    );
  }

  if (filters.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  if (filters.category && filters.category !== "all") {
    query = query.eq("category", filters.category);
  }

  if (filters.stock === "out_of_stock") {
    query = query.eq("track_inventory", true).eq("inventory_quantity", 0);
  } else if (filters.stock === "in_stock") {
    query = query.or("track_inventory.eq.false,inventory_quantity.gt.0");
  } else if (filters.stock === "low_stock") {
    query = query
      .eq("track_inventory", true)
      .gt("inventory_quantity", 0)
      .filter("inventory_quantity", "lte", "low_stock_threshold");
  }

  query = query.order(sortBy, { ascending }).range(from, to);

  const { data, error, count } = await query;

  if (error) {
    throw new Error(error.message);
  }

  const items = (data ?? []) as ProductListItem[];

  const { data: categoryRows } = await supabase
    .from("products")
    .select("category")
    .eq("store_id", storeId)
    .not("category", "is", null);

  const categories = Array.from(
    new Set(
      (categoryRows ?? [])
        .map((r) => r.category)
        .filter((c): c is string => Boolean(c)),
    ),
  ).sort((a, b) => a.localeCompare(b));

  return {
    items,
    total: count ?? items.length,
    page,
    pageSize,
    categories,
  };
}

export async function getProductById(
  supabase: Client,
  storeId: string,
  productId: string,
): Promise<ProductRow | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", storeId)
    .eq("id", productId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
