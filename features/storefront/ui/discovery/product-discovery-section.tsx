"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { StorefrontProductCard } from "@/features/storefront/lib/types";
import { getRecentlyViewed, type RecentlyViewedItem } from "@/features/storefront/lib/storage/recently-viewed";
import { ProductGrid } from "@/features/storefront/ui/product/product-grid";

type ProductDiscoverySectionProps = {
  storeSlug: string;
  localeTag: string;
  title: string;
  products: StorefrontProductCard[];
  id?: string;
};

export function ProductDiscoverySection({
  storeSlug,
  localeTag,
  title,
  products,
  id,
}: ProductDiscoverySectionProps) {
  if (products.length === 0) return null;

  return (
    <section id={id} className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
      <h2 className="mb-6 text-2xl font-bold sm:text-3xl">{title}</h2>
      <ProductGrid storeSlug={storeSlug} products={products} localeTag={localeTag} />
    </section>
  );
}

type RecentlyViewedSectionProps = {
  storeSlug: string;
  localeTag: string;
  excludeProductId?: string;
};

export function RecentlyViewedSection({
  storeSlug,
  localeTag,
  excludeProductId,
}: RecentlyViewedSectionProps) {
  const t = useTranslations("storefront");
  const [items, setItems] = useState<RecentlyViewedItem[]>([]);

  useEffect(() => {
    setItems(
      getRecentlyViewed(storeSlug).filter((i) => i.productId !== excludeProductId),
    );
  }, [storeSlug, excludeProductId]);

  if (items.length === 0) return null;

  const products: StorefrontProductCard[] = items.map((item) => ({
    id: item.productId,
    name: item.name,
    slug: item.slug,
    priceAmount: item.priceAmount,
    compareAtPrice: null,
    coverImageUrl: item.coverImageUrl,
  }));

  return (
    <ProductDiscoverySection
      storeSlug={storeSlug}
      localeTag={localeTag}
      title={t("discovery.recentlyViewed")}
      products={products}
    />
  );
}
