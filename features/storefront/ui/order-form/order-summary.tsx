"use client";

import { useTranslations } from "next-intl";
import { formatDzd } from "@/features/products/lib/format";
import type { OrderPricingResult } from "@/features/storefront/lib/pricing";

type OrderSummaryProps = {
  pricing: OrderPricingResult;
  localeTag: string;
};

export function OrderSummary({ pricing, localeTag }: OrderSummaryProps) {
  const t = useTranslations("storefront");

  const rows = [
    { label: t("summary.productPrice"), value: pricing.subtotal },
    { label: t("summary.shipping"), value: pricing.shipping },
    { label: t("summary.discount"), value: pricing.discount },
  ];

  return (
    <div className="space-y-3 rounded-2xl border border-border/60 bg-muted/30 p-4">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-center justify-between gap-4 text-sm"
        >
          <span className="text-muted-foreground">{row.label}</span>
          <span className="font-medium tabular-nums text-foreground">
            {row.value > 0
              ? formatDzd(row.value, localeTag)
              : t("summary.free")}
          </span>
        </div>
      ))}
      <div className="border-t border-border/60 pt-3">
        <div className="flex items-center justify-between gap-4">
          <span className="text-base font-semibold text-foreground">
            {t("summary.total")}
          </span>
          <span className="text-xl font-bold tabular-nums text-primary">
            {formatDzd(pricing.total, localeTag)}
          </span>
        </div>
      </div>
    </div>
  );
}
