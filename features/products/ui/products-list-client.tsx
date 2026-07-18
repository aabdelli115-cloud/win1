"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { LayoutGrid, List, Package, Plus, Search, SlidersHorizontal } from "lucide-react";
import { motion } from "framer-motion";
import { Link, usePathname, useRouter } from "@/shared/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { cn } from "@/shared/lib/utils";
import { productCategoryLabel } from "@/features/products/lib/category-label";
import { PRODUCT_CATEGORIES } from "@/features/products/lib/constants";
import type {
  ProductListResult,
  ProductSortDirection,
  ProductSortField,
  ProductStatus,
  ViewMode,
} from "@/features/products/lib/types";
import { ProductBulkBar } from "@/features/products/ui/product-bulk-bar";
import { ProductGrid } from "@/features/products/ui/product-grid";
import { ProductPagination } from "@/features/products/ui/product-pagination";
import { ProductTable } from "@/features/products/ui/product-table";

type ProductsListClientProps = {
  initial: ProductListResult;
  storeSlug: string;
  previewBaseUrl: string;
  locale: string;
  query: {
    search: string;
    status: ProductStatus | "all";
    category: string;
    stock: "all" | "in_stock" | "low_stock" | "out_of_stock";
    sortBy: ProductSortField;
    sortDir: ProductSortDirection;
    page: number;
    pageSize: number;
    view: ViewMode;
  };
};

export function ProductsListClient({
  initial,
  storeSlug,
  previewBaseUrl,
  locale,
  query,
}: ProductsListClientProps) {
  const t = useTranslations("products");
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchDraft, setSearchDraft] = useState(query.search);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const pushQuery = useCallback(
    (patch: Partial<typeof query>) => {
      const next = { ...query, ...patch };
      const params = new URLSearchParams();
      if (next.search) params.set("q", next.search);
      if (next.status !== "all") params.set("status", next.status);
      if (next.category !== "all") params.set("category", next.category);
      if (next.stock !== "all") params.set("stock", next.stock);
      if (next.sortBy !== "created_at") params.set("sortBy", next.sortBy);
      if (next.sortDir !== "desc") params.set("sortDir", next.sortDir);
      if (next.page > 1) params.set("page", String(next.page));
      if (next.pageSize !== 10) params.set("pageSize", String(next.pageSize));
      if (next.view !== "table") params.set("view", next.view);

      const qs = params.toString();
      startTransition(() => {
        router.push(qs ? `${pathname}?${qs}` : pathname);
      });
    },
    [pathname, query, router],
  );

  const categories = useMemo(() => {
    const fromData = initial.categories;
    const merged = Array.from(
      new Set([...PRODUCT_CATEGORIES, ...fromData]),
    );
    return merged;
  }, [initial.categories]);

  function toggle(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function toggleAll(checked: boolean) {
    setSelectedIds(checked ? initial.items.map((i) => i.id) : []);
  }

  function onSort(field: ProductSortField) {
    if (query.sortBy === field) {
      pushQuery({ sortDir: query.sortDir === "asc" ? "desc" : "asc", page: 1 });
    } else {
      pushQuery({ sortBy: field, sortDir: "asc", page: 1 });
    }
  }

  const hasFilters =
    query.search ||
    query.status !== "all" ||
    query.category !== "all" ||
    query.stock !== "all";

  return (
    <div className="space-y-8">
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        action={
          <Button asChild>
            <Link href="/dashboard/products/new">
              <Plus className="size-4" aria-hidden />
              {t("addProduct")}
            </Link>
          </Button>
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="space-y-4"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <form
            className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center"
            onSubmit={(e) => {
              e.preventDefault();
              pushQuery({ search: searchDraft.trim(), page: 1 });
            }}
          >
            <div className="relative w-full sm:max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-muted-foreground start-3"
                aria-hidden
              />
              <Input
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="h-10 ps-9"
                aria-label={t("searchPlaceholder")}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="outline" size="sm">
                {t("search")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFiltersOpen((o) => !o)}
              >
                <SlidersHorizontal className="size-4" aria-hidden />
                {t("filter")}
              </Button>
            </div>
          </form>

          <div className="flex items-center gap-1 rounded-xl border border-border/60 bg-surface-elevated/40 p-1">
            <Button
              type="button"
              size="sm"
              variant={query.view === "table" ? "secondary" : "ghost"}
              className={cn(query.view === "table" && "bg-primary/15 text-primary")}
              onClick={() => pushQuery({ view: "table" })}
              aria-label={t("view.table")}
            >
              <List className="size-4" />
            </Button>
            <Button
              type="button"
              size="sm"
              variant={query.view === "grid" ? "secondary" : "ghost"}
              className={cn(query.view === "grid" && "bg-primary/15 text-primary")}
              onClick={() => pushQuery({ view: "grid" })}
              aria-label={t("view.grid")}
            >
              <LayoutGrid className="size-4" />
            </Button>
          </div>
        </div>

        {filtersOpen ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="grid gap-3 rounded-2xl border border-border/60 bg-card/60 p-4 sm:grid-cols-3"
          >
            <label className="space-y-1.5 text-sm">
              <span className="text-muted-foreground">{t("filters.status")}</span>
              <select
                className="flex h-10 w-full rounded-xl border border-border/60 bg-surface-elevated/50 px-3 text-sm"
                value={query.status}
                onChange={(e) =>
                  pushQuery({
                    status: e.target.value as ProductStatus | "all",
                    page: 1,
                  })
                }
              >
                <option value="all">{t("filters.all")}</option>
                <option value="draft">{t("status.draft")}</option>
                <option value="active">{t("status.active")}</option>
                <option value="archived">{t("status.archived")}</option>
              </select>
            </label>
            <label className="space-y-1.5 text-sm">
              <span className="text-muted-foreground">{t("filters.category")}</span>
              <select
                className="flex h-10 w-full rounded-xl border border-border/60 bg-surface-elevated/50 px-3 text-sm"
                value={query.category}
                onChange={(e) =>
                  pushQuery({ category: e.target.value, page: 1 })
                }
              >
                <option value="all">{t("filters.all")}</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {productCategoryLabel(t, cat)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-sm">
              <span className="text-muted-foreground">{t("filters.stock")}</span>
              <select
                className="flex h-10 w-full rounded-xl border border-border/60 bg-surface-elevated/50 px-3 text-sm"
                value={query.stock}
                onChange={(e) =>
                  pushQuery({
                    stock: e.target.value as typeof query.stock,
                    page: 1,
                  })
                }
              >
                <option value="all">{t("filters.all")}</option>
                <option value="in_stock">{t("filters.inStock")}</option>
                <option value="low_stock">{t("filters.lowStock")}</option>
                <option value="out_of_stock">{t("filters.outOfStock")}</option>
              </select>
            </label>
            {hasFilters ? (
              <div className="sm:col-span-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchDraft("");
                    pushQuery({
                      search: "",
                      status: "all",
                      category: "all",
                      stock: "all",
                      page: 1,
                    });
                  }}
                >
                  {t("filters.clear")}
                </Button>
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </motion.div>

      <div className={cn("space-y-4 transition-opacity", pending && "opacity-60")}>
        {initial.items.length === 0 ? (
          <EmptyState
            icon={Package}
            title={hasFilters ? t("emptyFilteredTitle") : t("emptyTitle")}
            description={
              hasFilters ? t("emptyFilteredDescription") : t("emptyDescription")
            }
            action={
              hasFilters
                ? undefined
                : { label: t("emptyAction"), href: "/dashboard/products/new" }
            }
          />
        ) : query.view === "grid" ? (
          <ProductGrid
            items={initial.items}
            selectedIds={selectedIds}
            onToggle={toggle}
            storeSlug={storeSlug}
            previewBaseUrl={previewBaseUrl}
            locale={locale}
          />
        ) : (
          <ProductTable
            items={initial.items}
            selectedIds={selectedIds}
            onToggle={toggle}
            onToggleAll={toggleAll}
            sortBy={query.sortBy}
            sortDir={query.sortDir}
            onSort={onSort}
            storeSlug={storeSlug}
            previewBaseUrl={previewBaseUrl}
            locale={locale}
          />
        )}

        {initial.total > 0 ? (
          <ProductPagination
            page={query.page}
            pageSize={query.pageSize}
            total={initial.total}
            onPageChange={(page) => pushQuery({ page })}
            onPageSizeChange={(pageSize) => pushQuery({ pageSize, page: 1 })}
          />
        ) : null}
      </div>

      <ProductBulkBar
        selectedIds={selectedIds}
        onClear={() => setSelectedIds([])}
      />
    </div>
  );
}
