"use client";

import { Link } from "@/shared/i18n/navigation";
import { useTranslations } from "next-intl";
import { formatDzd } from "@/features/products/lib/format";
import type { StorefrontProductCard } from "@/features/storefront/lib/types";
import {
  ProductCardActions,
  ProductCardRating,
} from "@/features/storefront/ui/shopping/product-card-actions";
import { productPath } from "@/features/storefront/lib/urls";
import { cn } from "@/shared/lib/utils";

export type ProductCardData = StorefrontProductCard;

type ProductCardProps = {
  storeSlug: string;
  product: StorefrontProductCard;
  localeTag: string;
  className?: string;
  priority?: boolean;
};

export function ProductCard({
  storeSlug,
  product,
  localeTag,
  className,
  priority = false,
}: ProductCardProps) {
  const t = useTranslations("storefront");
  const href = productPath(storeSlug, product.slug);
  const onSale =
    product.compareAtPrice != null && product.compareAtPrice > product.priceAmount;
  const discountPct = onSale
    ? Math.round(
        ((product.compareAtPrice! - product.priceAmount) / product.compareAtPrice!) * 100,
      )
    : 0;

  return (
    <article className={cn("group relative", className)}>
      <Link href={href} className="block">
        <div className="storefront-card overflow-hidden transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
          <div className="storefront-product-image relative overflow-hidden">
            <ProductCardActions product={product} />
            <div className="absolute inset-0">
              {product.coverImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.coverImageUrl}
                  alt={product.name}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading={priority ? "eager" : "lazy"}
                  decoding="async"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                />
              ) : (
                <div className="flex size-full items-center justify-center bg-[var(--theme-surface)] text-sm text-[var(--theme-muted-text)]">
                  —
                </div>
              )}
            </div>
            {onSale ? (
              <span className="absolute start-3 top-3 rounded-full bg-[var(--theme-error)] px-2.5 py-1 text-xs font-bold text-white">
                -{discountPct}%
              </span>
            ) : null}
            {product.soldOut ? (
              <span className="absolute inset-x-3 bottom-3 rounded-full bg-black/70 px-3 py-1 text-center text-xs font-semibold text-white">
                {t("product.soldOut")}
              </span>
            ) : null}
          </div>

          <ProductCardRating product={product} />

          <div className="space-y-2 p-4">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug sm:text-base">
              {product.name}
            </h3>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-base font-bold text-[var(--theme-primary)]">
                {formatDzd(product.priceAmount, localeTag)}
              </span>
              {onSale ? (
                <span className="text-sm text-[var(--theme-muted-text)] line-through">
                  {formatDzd(product.compareAtPrice!, localeTag)}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
