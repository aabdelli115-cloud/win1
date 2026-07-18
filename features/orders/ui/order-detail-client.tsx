"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, Package, Printer } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDzd, formatOrderDate, formatOrderTime } from "@/features/orders/lib/format";
import type { OrderDetail } from "@/features/orders/lib/types";
import { OrderStatusBadge } from "@/features/orders/ui/order-status-badge";
import { OrderStatusSelect } from "@/features/orders/ui/order-status-select";
import { OrderTimeline } from "@/features/orders/ui/order-timeline";

type OrderDetailClientProps = {
  order: OrderDetail;
  locale: string;
  printOnLoad?: boolean;
};

export function OrderDetailClient({
  order,
  locale,
  printOnLoad = false,
}: OrderDetailClientProps) {
  const t = useTranslations("orders");
  const dateLocale = locale === "ar" ? "ar-DZ" : locale;

  useEffect(() => {
    if (printOnLoad) {
      window.print();
    }
  }, [printOnLoad]);

  return (
    <div className="space-y-8 print:space-y-6">
      <div className="flex flex-col gap-4 print:hidden sm:flex-row sm:items-center sm:justify-between">
        <Button asChild variant="ghost" size="sm" className="w-fit">
          <Link href="/dashboard/orders">
            <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
            {t("detail.back")}
          </Link>
        </Button>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="size-4" aria-hidden />
            {t("actions.print")}
          </Button>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="space-y-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-primary">
              {t("detail.orderLabel")}
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-secondary">
              #{order.order_number}
            </h1>
            <p className="text-sm text-muted-foreground">
              {formatOrderDate(order.created_at, locale)} ·{" "}
              {formatOrderTime(order.created_at, locale)}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <OrderStatusBadge status={order.status} />
            <OrderStatusSelect orderId={order.id} value={order.status} />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <DetailCard title={t("detail.sections.orderInfo")}>
              <dl className="grid gap-4 sm:grid-cols-2">
                <InfoRow
                  label={t("detail.fields.orderNumber")}
                  value={`#${order.order_number}`}
                />
                <InfoRow
                  label={t("detail.fields.date")}
                  value={formatOrderDate(order.created_at, locale)}
                />
                <InfoRow
                  label={t("detail.fields.status")}
                  value={<OrderStatusBadge status={order.status} />}
                />
                <InfoRow
                  label={t("detail.fields.paymentMethod")}
                  value={
                    order.payment_method
                      ? t(`payment.${order.payment_method}`)
                      : t("noData")
                  }
                />
              </dl>
            </DetailCard>

            <DetailCard title={t("detail.sections.customer")}>
              <dl className="grid gap-4 sm:grid-cols-2">
                <InfoRow
                  label={t("detail.fields.customerName")}
                  value={order.customer_name ?? t("noData")}
                />
                <InfoRow
                  label={t("detail.fields.phone")}
                  value={order.customer_phone ?? t("noData")}
                  dir="ltr"
                />
                <InfoRow
                  label={t("detail.fields.province")}
                  value={order.province ?? t("noData")}
                />
                <InfoRow
                  label={t("detail.fields.address")}
                  value={order.address_line ?? t("noData")}
                  className="sm:col-span-2"
                />
                <InfoRow
                  label={t("detail.fields.notes")}
                  value={order.notes?.trim() ? order.notes : t("noData")}
                  className="sm:col-span-2"
                />
              </dl>
            </DetailCard>

            <DetailCard title={t("detail.sections.products")}>
              <div className="space-y-4">
                {order.line_items.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t("noData")}</p>
                ) : (
                  order.line_items.map((item, index) => (
                    <div
                      key={`${item.product_id ?? item.name}-${index}`}
                      className="flex gap-4 rounded-xl border border-border/50 bg-surface-elevated/30 p-3"
                    >
                      <div className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted">
                        {item.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="size-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-muted-foreground">
                            <Package className="size-5 opacity-60" aria-hidden />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{item.name}</p>
                        {item.variant ? (
                          <p className="text-sm text-muted-foreground">
                            {t("detail.fields.variant")}: {item.variant}
                          </p>
                        ) : null}
                        <div className="mt-2 flex flex-wrap gap-4 text-sm">
                          <span>
                            {t("detail.fields.quantity")}: {item.quantity}
                          </span>
                          <span className="tabular-nums">
                            {t("detail.fields.price")}:{" "}
                            {formatDzd(item.unit_price_amount, dateLocale)}
                          </span>
                          <span className="font-medium tabular-nums">
                            {t("detail.fields.subtotal")}:{" "}
                            {formatDzd(item.total_amount, dateLocale)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </DetailCard>
          </div>

          <div className="space-y-6">
            <DetailCard title={t("detail.sections.summary")}>
              <dl className="space-y-3 text-sm">
                <SummaryRow
                  label={t("detail.fields.subtotal")}
                  value={formatDzd(order.subtotal_amount, dateLocale)}
                />
                <SummaryRow
                  label={t("detail.fields.shipping")}
                  value={formatDzd(order.shipping_amount, dateLocale)}
                />
                <SummaryRow
                  label={t("detail.fields.discount")}
                  value={formatDzd(order.discount_amount, dateLocale)}
                />
                <div className="border-t border-border/60 pt-3">
                  <SummaryRow
                    label={t("detail.fields.total")}
                    value={formatDzd(order.total_amount, dateLocale)}
                    emphasis
                  />
                </div>
              </dl>
            </DetailCard>

            <DetailCard title={t("detail.sections.timeline")}>
              <OrderTimeline entries={order.timeline} locale={locale} />
            </DetailCard>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function DetailCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="rounded-2xl border-border/60 bg-card p-5 shadow-soft">
      <h2 className="mb-4 text-lg font-semibold text-secondary">{title}</h2>
      {children}
    </Card>
  );
}

function InfoRow({
  label,
  value,
  className,
  dir,
}: {
  label: string;
  value: React.ReactNode;
  className?: string;
  dir?: "ltr" | "rtl";
}) {
  return (
    <div className={className}>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-foreground" dir={dir}>
        {value}
      </dd>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  emphasis,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className={emphasis ? "font-semibold text-secondary" : "text-muted-foreground"}>
        {label}
      </dt>
      <dd
        className={
          emphasis
            ? "text-lg font-bold tabular-nums text-secondary"
            : "font-medium tabular-nums"
        }
      >
        {value}
      </dd>
    </div>
  );
}
