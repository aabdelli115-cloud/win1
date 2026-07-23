"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { formatDzd } from "@/features/products/lib/format";
import type { StorefrontProductCard } from "@/features/storefront/lib/types";
import { getCompareList, toggleCompare } from "@/features/storefront/lib/storage/compare";
import { productPath } from "@/features/storefront/lib/urls";
import { useStorefrontShopping } from "@/features/storefront/ui/providers/storefront-shopping-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { StarRating } from "@/features/storefront/ui/reviews/star-rating";

type ComparePageClientProps = {
  storeSlug: string;
  localeTag: string;
  products: StorefrontProductCard[];
};

export function ComparePageClient({
  storeSlug,
  localeTag,
  products,
}: ComparePageClientProps) {
  const t = useTranslations("storefront");
  const { refreshBadges, badgeVersion } = useStorefrontShopping();
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    setCompareIds(getCompareList(storeSlug));
  }, [storeSlug, badgeVersion]);

  const compareProducts = useMemo(
    () =>
      compareIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is StorefrontProductCard => p != null),
    [products, compareIds],
  );

  if (compareProducts.length === 0) {
    return (
      <EmptyState
        title={t("compare.emptyTitle")}
        description={t("compare.emptyDescription")}
      />
    );
  }

  const rows: { label: string; render: (p: StorefrontProductCard) => ReactNode }[] = [
    {
      label: t("compare.price"),
      render: (p) => (
        <span className="font-bold text-[var(--theme-primary)]">
          {formatDzd(p.priceAmount, localeTag)}
        </span>
      ),
    },
    {
      label: t("compare.category"),
      render: (p) => p.category ?? "—",
    },
    {
      label: t("compare.brand"),
      render: (p) => p.brand ?? "—",
    },
    {
      label: t("reviews.title"),
      render: (p) =>
        p.averageRating && p.reviewCount ? (
          <div className="flex flex-col items-center gap-1">
            <StarRating value={p.averageRating} size="sm" />
            <span className="text-xs text-[var(--theme-muted-text)]">({p.reviewCount})</span>
          </div>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr>
            <th className="sticky start-0 z-10 bg-[var(--theme-background)] p-3 text-start font-medium text-[var(--theme-muted-text)]">
              {t("compare.title")}
            </th>
            {compareProducts.map((product) => (
              <th key={product.id} className="min-w-[160px] p-3 text-start align-top">
                <div className="space-y-3">
                  <button
                    type="button"
                    className="inline-flex size-8 items-center justify-center rounded-lg hover:bg-[var(--theme-surface)]"
                    aria-label={t("compare.remove")}
                    onClick={() => {
                      toggleCompare(storeSlug, product.id);
                      refreshBadges();
                      setCompareIds(getCompareList(storeSlug));
                    }}
                  >
                    <X className="size-4" />
                  </button>
                  <Link href={productPath(storeSlug, product.slug)} className="block space-y-2">
                    <div className="overflow-hidden rounded-xl bg-[var(--theme-surface)]">
                      {product.coverImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.coverImageUrl}
                          alt={product.name}
                          className="aspect-square size-full object-cover"
                          loading="lazy"
                        />
                      ) : null}
                    </div>
                    <p className="line-clamp-2 font-semibold">{product.name}</p>
                  </Link>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-t border-[var(--theme-border)]">
              <td className="sticky start-0 z-10 bg-[var(--theme-background)] p-3 font-medium text-[var(--theme-muted-text)]">
                {row.label}
              </td>
              {compareProducts.map((product) => (
                <td key={product.id} className="p-3 align-top">
                  {row.render(product)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
