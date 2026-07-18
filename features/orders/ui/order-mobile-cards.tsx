"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Link } from "@/shared/i18n/navigation";
import { Card } from "@/components/ui/card";
import { formatDzd, formatOrderDate } from "@/features/orders/lib/format";
import type { OrderListItem } from "@/features/orders/lib/types";
import { OrderRowActions } from "@/features/orders/ui/order-row-actions";
import { OrderStatusBadge } from "@/features/orders/ui/order-status-badge";

type OrderMobileCardsProps = {
  items: OrderListItem[];
  locale: string;
};

export function OrderMobileCards({ items, locale }: OrderMobileCardsProps) {
  const t = useTranslations("orders");

  return (
    <div className="grid gap-3 md:hidden">
      {items.map((order, index) => (
        <motion.div
          key={order.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: index * 0.04 }}
        >
          <Card className="rounded-2xl border-border/60 bg-card p-4 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <Link
                  href={`/dashboard/orders/${order.id}`}
                  className="text-base font-semibold text-primary hover:underline"
                >
                  #{order.order_number}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {formatOrderDate(order.created_at, locale)}
                </p>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">{t("table.customer")}</dt>
                <dd className="font-medium">{order.customer_name ?? t("noData")}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t("table.phone")}</dt>
                <dd dir="ltr" className="font-medium text-start">
                  {order.customer_phone ?? t("noData")}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t("table.province")}</dt>
                <dd className="font-medium">{order.province ?? t("noData")}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t("table.total")}</dt>
                <dd className="font-semibold tabular-nums">
                  {formatDzd(order.total_amount, locale === "ar" ? "ar-DZ" : locale)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-3">
              <p className="line-clamp-1 text-sm text-muted-foreground">
                {order.product_summary}
              </p>
              <OrderRowActions order={order} />
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
