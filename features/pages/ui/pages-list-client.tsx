"use client";

import { useCallback, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { FileText, Plus, Search } from "lucide-react";
import { Link, usePathname, useRouter } from "@/shared/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import type {
  LandingPageListResult,
  LandingPageStatus,
  PageSortDirection,
  PageSortField,
} from "@/features/pages/lib/types";
import { PagePagination } from "@/features/pages/ui/page-pagination";
import { PagesTable } from "@/features/pages/ui/pages-table";

type PagesListClientProps = {
  initial: LandingPageListResult;
  storeSlug: string;
  locale: string;
  query: {
    search: string;
    status: LandingPageStatus | "all";
    sortBy: PageSortField;
    sortDir: PageSortDirection;
    page: number;
    pageSize: number;
  };
};

export function PagesListClient({
  initial,
  storeSlug,
  locale,
  query,
}: PagesListClientProps) {
  const t = useTranslations("pages");
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [searchDraft, setSearchDraft] = useState(query.search);

  const pushQuery = useCallback(
    (patch: Partial<typeof query>) => {
      const next = { ...query, ...patch };
      const params = new URLSearchParams();
      if (next.search) params.set("q", next.search);
      if (next.status !== "all") params.set("status", next.status);
      if (next.sortBy !== "updated_at") params.set("sortBy", next.sortBy);
      if (next.sortDir !== "desc") params.set("sortDir", next.sortDir);
      if (next.page > 1) params.set("page", String(next.page));
      if (next.pageSize !== 10) params.set("pageSize", String(next.pageSize));
      const qs = params.toString();
      startTransition(() => {
        router.push(qs ? `${pathname}?${qs}` : pathname);
      });
    },
    [pathname, query, router],
  );

  function onSort(field: PageSortField) {
    if (query.sortBy === field) {
      pushQuery({ sortDir: query.sortDir === "asc" ? "desc" : "asc", page: 1 });
    } else {
      pushQuery({ sortBy: field, sortDir: "asc", page: 1 });
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        action={
          <Button asChild>
            <Link href="/dashboard/pages/new">
              <Plus className="size-4" />
              {t("createPage")}
            </Link>
          </Button>
        }
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <form
          className="relative flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            pushQuery({ search: searchDraft, page: 1 });
          }}
        >
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="ps-9"
          />
        </form>
        <select
          value={query.status}
          onChange={(e) =>
            pushQuery({
              status: e.target.value as LandingPageStatus | "all",
              page: 1,
            })
          }
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="all">{t("filters.allStatuses")}</option>
          <option value="draft">{t("status.draft")}</option>
          <option value="published">{t("status.published")}</option>
          <option value="scheduled">{t("status.scheduled")}</option>
          <option value="unpublished">{t("status.unpublished")}</option>
        </select>
      </div>

      {initial.items.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={t("empty.title")}
          description={t("empty.description")}
          action={{ label: t("createPage"), href: "/dashboard/pages/new" }}
        />
      ) : (
        <>
          <PagesTable
            items={initial.items}
            sortBy={query.sortBy}
            sortDir={query.sortDir}
            onSort={onSort}
            storeSlug={storeSlug}
            locale={locale}
            pending={pending}
          />
          <PagePagination
            page={initial.page}
            pageSize={initial.pageSize}
            total={initial.total}
            onPageChange={(page) => pushQuery({ page })}
          />
        </>
      )}
    </div>
  );
}
