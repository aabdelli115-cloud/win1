"use client";

import { useEffect } from "react";
import { trackRecentlyViewed } from "@/features/storefront/lib/storage/recently-viewed";

type RecentlyViewedTrackerProps = {
  storeSlug: string;
  product: {
    id: string;
    slug: string;
    name: string;
    coverImageUrl: string | null;
    priceAmount: number;
  };
};

export function RecentlyViewedTracker({ storeSlug, product }: RecentlyViewedTrackerProps) {
  useEffect(() => {
    trackRecentlyViewed(storeSlug, {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      coverImageUrl: product.coverImageUrl,
      priceAmount: product.priceAmount,
    });
  }, [storeSlug, product]);

  return null;
}
