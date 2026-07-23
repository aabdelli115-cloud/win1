"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { StorefrontProductCard } from "@/features/storefront/lib/types";
import { getWishlist } from "@/features/storefront/lib/storage/wishlist";
import { useStorefrontShopping } from "@/features/storefront/ui/providers/storefront-shopping-provider";
import { ProductGrid } from "@/features/storefront/ui/product/product-grid";
import { EmptyState } from "@/components/ui/empty-state";

type WishlistPageClientProps = {
  storeSlug: string;
  localeTag: string;
  products: StorefrontProductCard[];
};

export function WishlistPageClient({
  storeSlug,
  localeTag,
  products,
}: WishlistPageClientProps) {
  const t = useTranslations("storefront");
  const { badgeVersion } = useStorefrontShopping();
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  useEffect(() => {
    setWishlistIds(getWishlist(storeSlug));
  }, [storeSlug, badgeVersion]);

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds],
  );

  if (wishlistIds.length === 0 || wishlistProducts.length === 0) {
    return (
      <EmptyState
        title={t("wishlist.emptyTitle")}
        description={t("wishlist.emptyDescription")}
      />
    );
  }

  return (
    <ProductGrid storeSlug={storeSlug} products={wishlistProducts} localeTag={localeTag} />
  );
}
