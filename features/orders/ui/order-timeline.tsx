"use client";

import { useTranslations } from "next-intl";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { formatOrderDate, formatOrderTime } from "@/features/orders/lib/format";
import type { OrderTimelineEntry } from "@/features/orders/lib/types";
import { OrderStatusBadge } from "@/features/orders/ui/order-status-badge";

type OrderTimelineProps = {
  entries: OrderTimelineEntry[];
  locale: string;
};

export function OrderTimeline({ entries, locale }: OrderTimelineProps) {
  const t = useTranslations("orders");

  if (entries.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">{t("detail.timelineEmpty")}</p>
    );
  }

  return (
    <ol className="relative space-y-0">
      {entries.map((entry, index) => {
        const isLast = index === entries.length - 1;

        return (
          <li key={entry.id} className="relative flex gap-4 pb-6 last:pb-0">
            {!isLast ? (
              <span
                className="absolute top-8 bottom-0 w-px bg-border start-3.5"
                aria-hidden
              />
            ) : null}
            <span
              className={cn(
                "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border bg-card",
                isLast
                  ? "border-primary/30 bg-primary/10 text-primary"
                  : "border-border text-muted-foreground",
              )}
            >
              <CheckCircle2 className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <OrderStatusBadge status={entry.status} />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {formatOrderDate(entry.created_at, locale)} ·{" "}
                {formatOrderTime(entry.created_at, locale)}
              </p>
              <p className="mt-1 text-sm">
                {entry.changed_by_name
                  ? t("detail.timelineUser", { name: entry.changed_by_name })
                  : t("detail.timelineSystem")}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
