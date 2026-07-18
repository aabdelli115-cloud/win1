"use client";

import { useTranslations } from "next-intl";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Link } from "@/shared/i18n/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { productCategoryLabel } from "@/features/products/lib/category-label";
import { formatDzd, formatProductDate } from "@/features/products/lib/format";
import type {
  ProductListItem,
  ProductSortDirection,
  ProductSortField,
} from "@/features/products/lib/types";
import { InventoryCell } from "@/features/products/ui/inventory-cell";
import { ProductImageThumb } from "@/features/products/ui/product-image-thumb";
import { ProductRowActions } from "@/features/products/ui/product-row-actions";
import { ProductStatusBadge } from "@/features/products/ui/product-status-badge";
import { cn } from "@/shared/lib/utils";

type ProductTableProps = {
  items: ProductListItem[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onToggleAll: (checked: boolean) => void;
  sortBy: ProductSortField;
  sortDir: ProductSortDirection;
  onSort: (field: ProductSortField) => void;
  storeSlug: string;
  previewBaseUrl: string;
  locale: string;
};

function SortIcon({
  active,
  dir,
}: {
  active: boolean;
  dir: ProductSortDirection;
}) {
  if (!active) return <ArrowUpDown className="size-3.5 opacity-40" />;
  return dir === "asc" ? (
    <ArrowUp className="size-3.5 text-primary" />
  ) : (
    <ArrowDown className="size-3.5 text-primary" />
  );
}

export function ProductTable({
  items,
  selectedIds,
  onToggle,
  onToggleAll,
  sortBy,
  sortDir,
  onSort,
  storeSlug,
  previewBaseUrl,
  locale,
}: ProductTableProps) {
  const t = useTranslations("products");
  const allSelected = items.length > 0 && items.every((i) => selectedIds.includes(i.id));

  const headers: { key: ProductSortField | "product" | "sku" | "category" | "actions"; sortable?: ProductSortField; label: string }[] = [
    { key: "product", sortable: "name", label: t("table.product") },
    { key: "sku", label: t("table.sku") },
    { key: "category", label: t("table.category") },
    { key: "price_amount", sortable: "price_amount", label: t("table.price") },
    { key: "inventory_quantity", sortable: "inventory_quantity", label: t("table.inventory") },
    { key: "status", sortable: "status", label: t("table.status") },
    { key: "created_at", sortable: "created_at", label: t("table.created") },
    { key: "actions", label: t("table.actions") },
  ];

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-12">
            <Checkbox
              checked={allSelected}
              onCheckedChange={(checked) => onToggleAll(checked)}
              aria-label={t("bulk.selectAll")}
            />
          </TableHead>
          {headers.map((h) => (
            <TableHead key={h.key}>
              {h.sortable ? (
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                  onClick={() => onSort(h.sortable!)}
                >
                  {h.label}
                  <SortIcon active={sortBy === h.sortable} dir={sortDir} />
                </button>
              ) : (
                h.label
              )}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((product) => {
          const selected = selectedIds.includes(product.id);
          return (
            <TableRow
              key={product.id}
              data-state={selected ? "selected" : undefined}
              className={cn(selected && "bg-primary/5")}
            >
              <TableCell>
                <Checkbox
                  checked={selected}
                  onCheckedChange={() => onToggle(product.id)}
                  aria-label={t("bulk.selectOne", { name: product.name })}
                />
              </TableCell>
              <TableCell>
                <Link
                  href={`/dashboard/products/${product.id}`}
                  className="group flex items-center gap-3"
                >
                  <ProductImageThumb
                    src={product.cover_image_url}
                    alt={product.name}
                  />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground transition-colors group-hover:text-primary">
                      {product.name}
                    </p>
                    {product.brand ? (
                      <p className="truncate text-xs text-muted-foreground">
                        {product.brand}
                      </p>
                    ) : null}
                  </div>
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {product.sku || t("table.noSku")}
              </TableCell>
              <TableCell>
                {productCategoryLabel(t, product.category)}
              </TableCell>
              <TableCell className="font-medium tabular-nums">
                {formatDzd(product.price_amount, locale)}
              </TableCell>
              <TableCell>
                <InventoryCell
                  quantity={product.inventory_quantity}
                  trackInventory={product.track_inventory}
                  lowStockThreshold={product.low_stock_threshold}
                />
              </TableCell>
              <TableCell>
                <ProductStatusBadge status={product.status} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatProductDate(product.created_at, locale)}
              </TableCell>
              <TableCell>
                <ProductRowActions
                  product={product}
                  storeSlug={storeSlug}
                  previewBaseUrl={previewBaseUrl}
                />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
