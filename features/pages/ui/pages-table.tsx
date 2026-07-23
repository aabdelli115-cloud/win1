"use client";

import { useTranslations } from "next-intl";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  LandingPageListItem,
  PageSortDirection,
  PageSortField,
} from "@/features/pages/lib/types";
import { PageRowActions } from "@/features/pages/ui/page-row-actions";
import { PageStatusBadge } from "@/features/pages/ui/page-status-badge";
import { cn } from "@/shared/lib/utils";

type PagesTableProps = {
  items: LandingPageListItem[];
  sortBy: PageSortField;
  sortDir: PageSortDirection;
  onSort: (field: PageSortField) => void;
  storeSlug: string;
  locale: string;
  pending?: boolean;
};

function SortIcon({
  active,
  dir,
}: {
  active: boolean;
  dir: PageSortDirection;
}) {
  if (!active) return <ArrowUpDown className="size-3.5 opacity-40" />;
  return dir === "asc" ? (
    <ArrowUp className="size-3.5 text-primary" />
  ) : (
    <ArrowDown className="size-3.5 text-primary" />
  );
}

function formatDate(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function PagesTable({
  items,
  sortBy,
  sortDir,
  onSort,
  storeSlug,
  locale,
  pending,
}: PagesTableProps) {
  const t = useTranslations("pages");

  const columns: {
    key: PageSortField | "actions";
    sortable?: PageSortField;
    label: string;
  }[] = [
    { key: "name", sortable: "name", label: t("table.name") },
    { key: "slug", sortable: "slug", label: t("table.slug") },
    { key: "status", sortable: "status", label: t("table.status") },
    { key: "view_count", sortable: "view_count", label: t("table.views") },
    { key: "created_at", sortable: "created_at", label: t("table.createdAt") },
    { key: "updated_at", sortable: "updated_at", label: t("table.updatedAt") },
    { key: "actions", label: t("table.actions") },
  ];

  return (
    <div
      className={cn(
        "winmax-card overflow-hidden rounded-xl border border-border bg-card",
        pending && "opacity-60",
      )}
    >
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col) => (
              <TableHead key={col.key}>
                {col.sortable ? (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 font-medium"
                    onClick={() => onSort(col.sortable!)}
                  >
                    {col.label}
                    <SortIcon active={sortBy === col.sortable} dir={sortDir} />
                  </button>
                ) : (
                  col.label
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.name}</TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                /p/{item.slug}
              </TableCell>
              <TableCell>
                <PageStatusBadge status={item.status} />
              </TableCell>
              <TableCell>{item.view_count.toLocaleString(locale)}</TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(item.created_at, locale)}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(item.updated_at, locale)}
              </TableCell>
              <TableCell>
                <PageRowActions item={item} storeSlug={storeSlug} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
