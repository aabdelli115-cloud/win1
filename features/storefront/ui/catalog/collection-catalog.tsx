"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { CatalogSort, StorefrontProductCard } from "@/features/storefront/lib/types";
import {
  CATALOG_PAGE_SIZE,
  extractCategories,
  filterProducts,
  paginateProducts,
  sortProducts,
} from "@/features/storefront/lib/catalog";
import { ProductGrid } from "@/features/storefront/ui/product/product-grid";
import { EmptyState } from "@/components/ui/empty-state";

type CollectionCatalogProps = {
  storeSlug: string;
  localeTag: string;
  products: StorefrontProductCard[];
  title?: string;
};

export function CollectionCatalog({
  storeSlug,
  localeTag,
  products,
  title,
}: CollectionCatalogProps) {
  const t = useTranslations("storefront");
  const [sort, setSort] = useState<CatalogSort>("featured");
  const [category, setCategory] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [page, setPage] = useState(1);

  const categories = useMemo(() => extractCategories(products), [products]);

  const filtered = useMemo(() => {
    return sortProducts(
      filterProducts(products, {
        category: category || undefined,
        inStockOnly,
        onSaleOnly,
      }),
      sort,
    );
  }, [products, sort, category, inStockOnly, onSaleOnly]);

  const pagination = useMemo(
    () => paginateProducts(filtered, page, CATALOG_PAGE_SIZE),
    [filtered, page],
  );

  return (
    <div className="space-y-6">
      <div className="storefront-card flex flex-col gap-4 p-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 text-sm">
            <span className="font-medium">{t("catalog.sort")}</span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as CatalogSort);
                setPage(1);
              }}
              className="h-10 w-full rounded-lg border border-[var(--theme-border)] bg-transparent px-3"
            >
              <option value="featured">{t("catalog.sortFeatured")}</option>
              <option value="newest">{t("catalog.sortNewest")}</option>
              <option value="price-asc">{t("catalog.sortPriceAsc")}</option>
              <option value="price-desc">{t("catalog.sortPriceDesc")}</option>
              <option value="name-asc">{t("catalog.sortName")}</option>
            </select>
          </label>

          {categories.length > 0 ? (
            <label className="space-y-1 text-sm">
              <span className="font-medium">{t("catalog.category")}</span>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="h-10 w-full rounded-lg border border-[var(--theme-border)] bg-transparent px-3"
              >
                <option value="">{t("catalog.allCategories")}</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <label className="flex items-center gap-2 self-end text-sm">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => {
                setInStockOnly(e.target.checked);
                setPage(1);
              }}
            />
            {t("catalog.inStockOnly")}
          </label>

          <label className="flex items-center gap-2 self-end text-sm">
            <input
              type="checkbox"
              checked={onSaleOnly}
              onChange={(e) => {
                setOnSaleOnly(e.target.checked);
                setPage(1);
              }}
            />
            {t("catalog.onSaleOnly")}
          </label>
        </div>

        <p className="text-sm text-[var(--theme-muted-text)]">
          {t("catalog.results", { count: filtered.length })}
        </p>
      </div>

      {pagination.items.length === 0 ? (
        <EmptyState
          title={t("catalog.emptyTitle")}
          description={t("catalog.emptyDescription")}
        />
      ) : (
        <>
          <ProductGrid
            storeSlug={storeSlug}
            products={pagination.items}
            localeTag={localeTag}
          />

          {pagination.hasMore ? (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                className="storefront-btn-primary min-w-[200px]"
                onClick={() => setPage((p) => p + 1)}
              >
                {t("catalog.loadMore")}
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
