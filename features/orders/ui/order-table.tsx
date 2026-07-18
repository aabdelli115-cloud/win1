"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDzd, formatOrderDate } from "@/features/orders/lib/format";
import type { OrderListItem } from "@/features/orders/lib/types";
import { OrderRowActions } from "@/features/orders/ui/order-row-actions";
import { OrderStatusBadge } from "@/features/orders/ui/order-status-badge";

type OrderTableProps = {
  items: OrderListItem[];
  locale: string;
};

export function OrderTable({ items, locale }: OrderTableProps) {
  const t = useTranslations("orders");

  return (
    <div className="hidden md:block">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>{t("table.orderNumber")}</TableHead>
            <TableHead>{t("table.customer")}</TableHead>
            <TableHead>{t("table.phone")}</TableHead>
            <TableHead>{t("table.province")}</TableHead>
            <TableHead>{t("table.products")}</TableHead>
            <TableHead>{t("table.total")}</TableHead>
            <TableHead>{t("table.payment")}</TableHead>
            <TableHead>{t("table.status")}</TableHead>
            <TableHead>{t("table.createdAt")}</TableHead>
            <TableHead className="text-end">{t("table.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((order) => (
            <TableRow key={order.id}>
              <TableCell>
                <Link
                  href={`/dashboard/orders/${order.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  #{order.order_number}
                </Link>
              </TableCell>
              <TableCell>{order.customer_name ?? t("noData")}</TableCell>
              <TableCell dir="ltr" className="text-start">
                {order.customer_phone ?? t("noData")}
              </TableCell>
              <TableCell>{order.province ?? t("noData")}</TableCell>
              <TableCell>
                <span className="line-clamp-1">{order.product_summary}</span>
                {order.product_count > 0 ? (
                  <span className="ms-1 text-xs text-muted-foreground">
                    ({order.product_count})
                  </span>
                ) : null}
              </TableCell>
              <TableCell className="font-medium tabular-nums">
                {formatDzd(order.total_amount, locale === "ar" ? "ar-DZ" : locale)}
              </TableCell>
              <TableCell>
                {order.payment_method
                  ? t(`payment.${order.payment_method}`)
                  : t("noData")}
              </TableCell>
              <TableCell>
                <OrderStatusBadge status={order.status} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatOrderDate(order.created_at, locale)}
              </TableCell>
              <TableCell className="text-end">
                <OrderRowActions order={order} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
