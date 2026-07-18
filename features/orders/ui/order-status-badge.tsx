"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/shared/lib/utils";
import type { OrderStatus } from "@/features/orders/lib/constants";

const STATUS_STYLES: Record<
  OrderStatus,
  { variant: "default" | "secondary" | "outline" | "success" | "warning" | "purple" | "accent"; className?: string }
> = {
  new: { variant: "accent", className: "bg-sky-100 text-sky-800 border-sky-200" },
  confirmed: { variant: "default" },
  preparing: { variant: "warning", className: "bg-amber-100 text-amber-900 border-amber-200" },
  shipped: { variant: "purple" },
  delivered: { variant: "success" },
  cancelled: { variant: "secondary", className: "bg-slate-100 text-slate-600" },
  returned: { variant: "outline", className: "bg-rose-50 text-rose-700 border-rose-200" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const t = useTranslations("orders");
  const style = STATUS_STYLES[status];

  return (
    <Badge
      variant={style.variant}
      className={cn("font-medium", style.className)}
    >
      {t(`status.${status}`)}
    </Badge>
  );
}
