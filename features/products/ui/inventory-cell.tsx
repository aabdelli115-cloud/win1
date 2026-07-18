"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/utils";

type InventoryCellProps = {
  quantity: number;
  trackInventory: boolean;
  lowStockThreshold: number;
};

export function InventoryCell({
  quantity,
  trackInventory,
  lowStockThreshold,
}: InventoryCellProps) {
  const t = useTranslations("products");

  if (!trackInventory) {
    return (
      <span className="text-sm text-muted-foreground">{t("inventory.notTracked")}</span>
    );
  }

  const isOut = quantity <= 0;
  const isLow = !isOut && quantity <= lowStockThreshold;

  return (
    <span
      className={cn(
        "text-sm font-medium tabular-nums",
        isOut && "text-destructive",
        isLow && "text-amber-500",
        !isOut && !isLow && "text-foreground",
      )}
    >
      {quantity}
      {isOut ? (
        <span className="ms-1.5 text-xs font-normal">{t("inventory.outOfStock")}</span>
      ) : null}
      {isLow ? (
        <span className="ms-1.5 text-xs font-normal">{t("inventory.lowStock")}</span>
      ) : null}
    </span>
  );
}
