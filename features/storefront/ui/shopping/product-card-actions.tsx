"use client";

import { useEffect, useState } from "react";
import { Eye, Heart, Scale, ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { formatDzd } from "@/features/products/lib/format";
import type { StorefrontProductCard } from "@/features/storefront/lib/types";
import { toggleCompare } from "@/features/storefront/lib/storage/compare";
import { isWishlisted, toggleWishlist } from "@/features/storefront/lib/storage/wishlist";
import { productPath } from "@/features/storefront/lib/urls";
import { useStorefrontShopping } from "@/features/storefront/ui/providers/storefront-shopping-provider";
import { StarRating } from "@/features/storefront/ui/reviews/star-rating";
import { toast } from "sonner";

type ProductCardActionsProps = {
  product: StorefrontProductCard;
  showQuickView?: boolean;
  showQuickBuy?: boolean;
};

export function ProductCardActions({
  product,
  showQuickView = true,
  showQuickBuy = true,
}: ProductCardActionsProps) {
  const t = useTranslations("storefront");
  const { storeSlug, localeTag, openQuickView, refreshBadges } = useStorefrontShopping();
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    setWishlisted(isWishlisted(storeSlug, product.id));
  }, [storeSlug, product.id]);

  return (
    <div className="absolute end-2 top-2 z-10 flex flex-col gap-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
      <IconButton
        label={wishlisted ? t("wishlist.remove") : t("wishlist.add")}
        active={wishlisted}
        onClick={() => {
          const next = toggleWishlist(storeSlug, product.id);
          setWishlisted(next.includes(product.id));
          refreshBadges();
          toast.success(
            next.includes(product.id) ? t("wishlist.added") : t("wishlist.removed"),
          );
        }}
      >
        <Heart className={wishlisted ? "fill-current" : undefined} />
      </IconButton>

      <IconButton
        label={t("compare.add")}
        onClick={() => {
          const result = toggleCompare(storeSlug, product.id);
          refreshBadges();
          if (result.full) toast.error(t("compare.full"));
          else if (result.added) toast.success(t("compare.added"));
          else toast.success(t("compare.removed"));
        }}
      >
        <Scale />
      </IconButton>

      {showQuickView ? (
        <IconButton
          label={t("quickView.title")}
          onClick={() => openQuickView(product)}
        >
          <Eye />
        </IconButton>
      ) : null}

      {showQuickBuy && !product.soldOut ? (
        <Link
          href={productPath(storeSlug, product.slug)}
          className="inline-flex size-9 items-center justify-center rounded-full bg-[var(--theme-primary)] text-white shadow-md"
          aria-label={t("quickBuy.title")}
        >
          <ShoppingBag className="size-4" />
        </Link>
      ) : null}
    </div>
  );
}

function IconButton({
  children,
  label,
  onClick,
  active = false,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`inline-flex size-9 items-center justify-center rounded-full bg-white/95 text-[var(--theme-text)] shadow-md backdrop-blur transition-transform hover:scale-105 ${
        active ? "text-[var(--theme-error)]" : ""
      }`}
    >
      {children}
    </button>
  );
}

export function ProductCardRating({ product }: { product: StorefrontProductCard }) {
  if (!product.averageRating || !product.reviewCount) return null;
  return (
    <div className="flex items-center gap-2 px-4 pb-1">
      <StarRating value={product.averageRating} />
      <span className="text-xs text-[var(--theme-muted-text)]">({product.reviewCount})</span>
    </div>
  );
}
