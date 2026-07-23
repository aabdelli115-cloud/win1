"use client";

import { useEffect, useState } from "react";
import { Heart, Scale } from "lucide-react";
import { Link } from "@/shared/i18n/navigation";
import { useTranslations } from "next-intl";
import { getCompareList } from "@/features/storefront/lib/storage/compare";
import { getWishlist } from "@/features/storefront/lib/storage/wishlist";
import { comparePath, wishlistPath } from "@/features/storefront/lib/urls";
import { useStorefrontShopping } from "@/features/storefront/ui/providers/storefront-shopping-provider";
import { SearchTrigger } from "@/features/storefront/ui/search/search-dialog";

type HeaderShoppingLinksProps = {
  storeSlug: string;
  localeTag: string;
  showSearch?: boolean;
  showWishlist?: boolean;
};

export function HeaderShoppingLinks({
  storeSlug,
  localeTag,
  showSearch = true,
  showWishlist = true,
}: HeaderShoppingLinksProps) {
  const t = useTranslations("storefront");
  const { badgeVersion } = useStorefrontShopping();
  const [wishlistCount, setWishlistCount] = useState(0);
  const [compareCount, setCompareCount] = useState(0);

  useEffect(() => {
    setWishlistCount(getWishlist(storeSlug).length);
    setCompareCount(getCompareList(storeSlug).length);
  }, [storeSlug, badgeVersion]);

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      {showSearch ? <SearchTrigger storeSlug={storeSlug} localeTag={localeTag} /> : null}

      {showWishlist ? (
        <Link
          href={wishlistPath(storeSlug)}
          className="relative inline-flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-[var(--theme-surface)]"
          aria-label={t("wishlist.title")}
        >
          <Heart className="size-5" aria-hidden />
          {wishlistCount > 0 ? (
            <span className="absolute -end-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-[var(--theme-primary)] text-[10px] font-bold text-white">
              {wishlistCount}
            </span>
          ) : null}
        </Link>
      ) : null}

      <Link
        href={comparePath(storeSlug)}
        className="relative inline-flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-[var(--theme-surface)]"
        aria-label={t("compare.title")}
      >
        <Scale className="size-5" aria-hidden />
        {compareCount > 0 ? (
          <span className="absolute -end-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-[var(--theme-primary)] text-[10px] font-bold text-white">
            {compareCount}
          </span>
        ) : null}
      </Link>
    </div>
  );
}
