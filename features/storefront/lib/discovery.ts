import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import type { SearchResultItem } from "@/features/storefront/lib/types";
import {
  getActiveProducts,
  getStoreCollections,
  type StorefrontProduct,
} from "@/features/storefront/lib/queries";
import { parseProductImages, resolveCoverImage } from "@/features/products/lib/images";
import { parseProductReviews, summarizeReviews } from "@/features/storefront/lib/reviews";
import { toProductCard } from "@/features/storefront/lib/catalog";
import type { StorefrontProductCard } from "@/features/storefront/lib/types";

type Client = SupabaseClient<Database>;

function mapToCard(product: StorefrontProduct): StorefrontProductCard {
  const images = parseProductImages(product.images);
  const reviews = parseProductReviews(product.metadata);
  const summary = summarizeReviews(reviews);
  return toProductCard(
    product,
    resolveCoverImage(images, product.cover_image_url),
    {
      averageRating: summary.totalReviews > 0 ? summary.averageRating : undefined,
      reviewCount: summary.totalReviews > 0 ? summary.totalReviews : undefined,
    },
  );
}

export async function searchStorefront(
  supabase: Client,
  storeId: string,
  query: string,
  limit = 8,
): Promise<SearchResultItem[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const [products, collections] = await Promise.all([
    getActiveProducts(supabase, storeId),
    getStoreCollections(supabase, storeId),
  ]);

  const productResults: SearchResultItem[] = products
    .filter((p) => {
      const haystack = [p.name, p.short_description, p.category, p.brand, p.slug]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    })
    .slice(0, limit)
    .map((p) => ({
      type: "product" as const,
      id: p.id,
      name: p.name,
      slug: p.slug,
      imageUrl: resolveCoverImage(parseProductImages(p.images), p.cover_image_url),
      priceAmount: p.price_amount,
    }));

  const collectionResults: SearchResultItem[] = collections
    .filter((c) => {
      const haystack = [c.name, c.description, c.slug].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(q);
    })
    .slice(0, Math.max(0, limit - productResults.length))
    .map((c) => ({
      type: "collection" as const,
      id: c.id,
      name: c.name,
      slug: c.slug,
      imageUrl: c.image_url,
    }));

  return [...productResults, ...collectionResults].slice(0, limit);
}

export async function getNewArrivals(
  supabase: Client,
  storeId: string,
  limit = 8,
): Promise<StorefrontProductCard[]> {
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, short_description, description, seo_title, seo_description, price_amount, compare_at_price_amount, cover_image_url, images, variants, status, inventory_quantity, track_inventory, brand, category, metadata, created_at, published_at",
    )
    .eq("store_id", storeId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []).map((p) => mapToCard(p as StorefrontProduct));
}

export async function getTrendingProducts(
  supabase: Client,
  storeId: string,
  limit = 8,
): Promise<StorefrontProductCard[]> {
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, short_description, description, seo_title, seo_description, price_amount, compare_at_price_amount, cover_image_url, images, variants, status, inventory_quantity, track_inventory, brand, category, metadata, created_at, published_at",
    )
    .eq("store_id", storeId)
    .eq("status", "active")
    .order("updated_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []).map((p) => mapToCard(p as StorefrontProduct));
}

export async function getRelatedProducts(
  supabase: Client,
  storeId: string,
  product: Pick<StorefrontProduct, "id" | "category" | "brand" | "metadata">,
  limit = 4,
): Promise<StorefrontProductCard[]> {
  const all = await getActiveProducts(supabase, storeId);
  const category = product.category?.trim().toLowerCase();
  const brand = product.brand?.trim().toLowerCase();

  const related = all
    .filter((p) => p.id !== product.id)
    .map((p) => {
      let score = 0;
      if (category && p.category?.trim().toLowerCase() === category) score += 3;
      if (brand && p.brand?.trim().toLowerCase() === brand) score += 2;
      return { p, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ p }) => mapToCard(p));

  if (related.length >= limit) return related;

  const filler = all
    .filter((p) => p.id !== product.id && !related.some((r) => r.id === p.id))
    .slice(0, limit - related.length)
    .map(mapToCard);

  return [...related, ...filler];
}

export async function getRecommendedProducts(
  supabase: Client,
  storeId: string,
  excludeId: string,
  limit = 4,
): Promise<StorefrontProductCard[]> {
  const products = await getActiveProducts(supabase, storeId);
  return products
    .filter((p) => p.id !== excludeId)
    .filter((p) => {
      const onSale =
        p.compare_at_price_amount != null && p.compare_at_price_amount > p.price_amount;
      return onSale || !p.track_inventory || p.inventory_quantity > 0;
    })
    .slice(0, limit)
    .map(mapToCard);
}

export function mapProductsToCards(products: StorefrontProduct[]): StorefrontProductCard[] {
  return products.map(mapToCard);
}
