"use client";

import { useMemo, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Package, Puzzle } from "lucide-react";
import { Link } from "@/shared/i18n/navigation";
import { PageHeader } from "@/shared/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_MARKETPLACE_PAGE_SIZE,
  MARKETPLACE_CATEGORIES,
  MARKETPLACE_SORT_OPTIONS,
} from "@/features/apps/lib/constants";
import type {
  InstalledAppRow,
  MarketplaceAppRow,
  MarketplaceFilters,
  MarketplaceSortOption,
} from "@/features/apps/lib/types";
import { AppsNav } from "@/features/apps/ui/apps-nav";
import { MarketplaceAppCard } from "@/features/apps/ui/marketplace-app-card";

type MarketplaceHomeClientProps = {
  initial: {
    items: MarketplaceAppRow[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
  overview: {
    installedCount: number;
    favoritesCount: number;
    updatesAvailable: number;
    installed: InstalledAppRow[];
  };
  query: MarketplaceFilters;
};

export function MarketplaceHomeClient({
  initial,
  overview,
  query,
}: MarketplaceHomeClientProps) {
  const t = useTranslations("apps");
  const [search, setSearch] = useState(query.search);
  const [category, setCategory] = useState(query.category);
  const [sort, setSort] = useState<MarketplaceSortOption>(query.sort);
  const [, startTransition] = useTransition();

  const buildHref = (overrides: Partial<MarketplaceFilters>) => {
    const params = new URLSearchParams();
    const next = { ...query, ...overrides };
    if (next.search) params.set("q", next.search);
    if (next.category !== "all") params.set("category", next.category);
    if (next.sort !== "featured") params.set("sort", next.sort);
    if (next.page > 1) params.set("page", String(next.page));
    const qs = params.toString();
    return qs ? `/dashboard/apps?${qs}` : "/dashboard/apps";
  };

  const applyFilters = () => {
    startTransition(() => {
      window.location.href = buildHref({ search, category, sort, page: 1 });
    });
  };

  const featuredApps = useMemo(
    () => initial.items.filter((app) => app.featured).slice(0, 3),
    [initial.items],
  );

  return (
    <>
      <PageHeader title={t("home.title")} description={t("home.subtitle")} />

      <AppsNav />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/60 bg-card p-4">
          <p className="text-sm text-muted-foreground">{t("home.stats.installed")}</p>
          <p className="mt-1 text-2xl font-semibold">{overview.installedCount}</p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-4">
          <p className="text-sm text-muted-foreground">{t("home.stats.favorites")}</p>
          <p className="mt-1 text-2xl font-semibold">{overview.favoritesCount}</p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-4">
          <p className="text-sm text-muted-foreground">{t("home.stats.updates")}</p>
          <p className="mt-1 text-2xl font-semibold">{overview.updatesAvailable}</p>
        </div>
      </div>

      {overview.installed.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-muted-foreground">
              {t("home.installedPreview")}
            </h2>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/apps/installed">{t("home.viewInstalled")}</Link>
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {overview.installed.slice(0, 3).map((app) => (
              <Link
                key={app.id}
                href={`/dashboard/apps/installed/${app.id}`}
                className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-4 transition-colors hover:border-primary/30"
              >
                <Package className="size-5 text-accent" aria-hidden />
                <div className="min-w-0">
                  <p className="truncate font-medium">{app.appName}</p>
                  <p className="text-xs text-muted-foreground">v{app.version}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && applyFilters()}
          placeholder={t("home.searchPlaceholder")}
          className="lg:max-w-sm"
          aria-label={t("home.searchPlaceholder")}
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              startTransition(() => {
                window.location.href = buildHref({ category: "all", page: 1 });
              });
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              category === "all"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {t("categories.all")}
          </button>
          {MARKETPLACE_CATEGORIES.slice(0, 8).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                startTransition(() => {
                  window.location.href = buildHref({ category: cat, page: 1 });
                });
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                category === cat
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {t(`categories.${cat}`)}
            </button>
          ))}
        </div>
        <select
          value={sort}
          onChange={(e) => {
            const nextSort = e.target.value as MarketplaceSortOption;
            setSort(nextSort);
            startTransition(() => {
              window.location.href = buildHref({ sort: nextSort, page: 1 });
            });
          }}
          className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
          aria-label={t("home.sortLabel")}
        >
          {MARKETPLACE_SORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {t(`sort.${option}`)}
            </option>
          ))}
        </select>
        <Button type="button" onClick={applyFilters}>
          {t("home.applyFilters")}
        </Button>
      </div>

      {featuredApps.length > 0 && query.page === 1 && !query.search ? (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            {t("home.featured")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {featuredApps.map((app) => (
              <MarketplaceAppCard key={app.id} app={app} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("home.allApps")} ({initial.total})
        </h2>

        {initial.items.length === 0 ? (
          <EmptyState
            icon={Puzzle}
            title={t("home.emptyTitle")}
            description={t("home.emptyDescription")}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {initial.items.map((app) => (
              <MarketplaceAppCard key={app.id} app={app} />
            ))}
          </div>
        )}

        {initial.totalPages > 1 ? (
          <div className="flex items-center justify-center gap-2">
            {Array.from({ length: initial.totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={page === initial.page ? "default" : "outline"}
                size="sm"
                asChild
              >
                <Link href={buildHref({ page })}>{page}</Link>
              </Button>
            ))}
          </div>
        ) : null}
      </section>
    </>
  );
}
