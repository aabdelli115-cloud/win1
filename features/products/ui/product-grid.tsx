"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Link } from "@/shared/i18n/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { productCategoryLabel } from "@/features/products/lib/category-label";
import { formatDzd } from "@/features/products/lib/format";
import type { ProductListItem } from "@/features/products/lib/types";
import { InventoryCell } from "@/features/products/ui/inventory-cell";
import { ProductImageThumb } from "@/features/products/ui/product-image-thumb";
import { ProductRowActions } from "@/features/products/ui/product-row-actions";
import { ProductStatusBadge } from "@/features/products/ui/product-status-badge";
import { cn } from "@/shared/lib/utils";

type ProductGridProps = {
  items: ProductListItem[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  storeSlug: string;
  previewBaseUrl: string;
  locale: string;
};

export function ProductGrid({
  items,
  selectedIds,
  onToggle,
  storeSlug,
  previewBaseUrl,
  locale,
}: ProductGridProps) {
  const t = useTranslations("products");

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((product, index) => {
        const selected = selectedIds.includes(product.id);
        return (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03, duration: 0.35 }}
          >
            <Card
              className={cn(
                "group relative overflow-hidden border-border/60 transition-all duration-300 hover:border-primary/30 hover:shadow-soft-lg",
                selected && "border-primary/40 ring-1 ring-primary/30",
              )}
            >
              <div className="absolute start-3 top-3 z-10">
                <Checkbox
                  checked={selected}
                  onCheckedChange={() => onToggle(product.id)}
                  aria-label={t("bulk.selectOne", { name: product.name })}
                  className="bg-card/90"
                />
              </div>
              <div className="absolute end-2 top-2 z-10">
                <ProductRowActions
                  product={product}
                  storeSlug={storeSlug}
                  previewBaseUrl={previewBaseUrl}
                />
              </div>
              <Link href={`/dashboard/products/${product.id}`} className="block">
                <div className="relative aspect-[4/3] overflow-hidden bg-surface-elevated/60">
                  {product.cover_image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.cover_image_url}
                      alt={product.name}
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center">
                      <ProductImageThumb src={null} alt={product.name} size="lg" />
                    </div>
                  )}
                </div>
                <div className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold transition-colors group-hover:text-primary">
                        {product.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {product.sku || t("table.noSku")}
                        {product.category
                          ? ` · ${productCategoryLabel(t, product.category)}`
                          : ""}
                      </p>
                    </div>
                    <ProductStatusBadge status={product.status} />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-base font-semibold tabular-nums text-primary">
                      {formatDzd(product.price_amount, locale)}
                    </p>
                    <InventoryCell
                      quantity={product.inventory_quantity}
                      trackInventory={product.track_inventory}
                      lowStockThreshold={product.low_stock_threshold}
                    />
                  </div>
                </div>
              </Link>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
