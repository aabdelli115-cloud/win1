"use client";

import { useCallback, useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Download, Search, ShoppingBag, SlidersHorizontal } from "lucide-react";
import { motion } from "framer-motion";
import { usePathname, useRouter } from "@/shared/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import {
  ALGERIAN_WILAYA_CODES,
  DATE_RANGE_PRESETS,
  DELIVERY_COMPANIES,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  type DateRangePreset,
  type OrderStatus,
  type PaymentMethod,
} from "@/features/orders/lib/constants";
import type { OrderListResult } from "@/features/orders/lib/types";
import { getWilayaLabel } from "@/features/orders/lib/wilaya-labels";
import type { Locale } from "@/shared/i18n/config";
import { OrderMobileCards } from "@/features/orders/ui/order-mobile-cards";
import { OrderPagination } from "@/features/orders/ui/order-pagination";
import { OrderTable } from "@/features/orders/ui/order-table";

type OrdersListClientProps = {
  initial: OrderListResult;
  locale: string;
  query: {
    search: string;
    status: OrderStatus | "all";
    dateRange: DateRangePreset;
    paymentMethod: PaymentMethod | "all";
    province: string;
    deliveryCompany: string;
    page: number;
    pageSize: number;
  };
};

export function OrdersListClient({
  initial,
  locale,
  query,
}: OrdersListClientProps) {
  const t = useTranslations("orders");
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [searchDraft, setSearchDraft] = useState(query.search);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const pushQuery = useCallback(
    (patch: Partial<typeof query>) => {
      const next = { ...query, ...patch };
      const params = new URLSearchParams();
      if (next.search) params.set("q", next.search);
      if (next.status !== "all") params.set("status", next.status);
      if (next.dateRange !== "all") params.set("date", next.dateRange);
      if (next.paymentMethod !== "all") {
        params.set("payment", next.paymentMethod);
      }
      if (next.province !== "all") params.set("province", next.province);
      if (next.deliveryCompany !== "all") {
        params.set("delivery", next.deliveryCompany);
      }
      if (next.page > 1) params.set("page", String(next.page));
      if (next.pageSize !== 10) params.set("pageSize", String(next.pageSize));

      const qs = params.toString();
      startTransition(() => {
        router.push(qs ? `${pathname}?${qs}` : pathname);
      });
    },
    [pathname, query, router],
  );

  useEffect(() => {
    setSearchDraft(query.search);
  }, [query.search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchDraft.trim();
      if (trimmed === query.search.trim()) return;
      pushQuery({ search: trimmed, page: 1 });
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchDraft, query.search, pushQuery]);

  const provinceOptions = useMemo(() => {
    const fromData = initial.provinces;
    const codes = ALGERIAN_WILAYA_CODES.map((code) => ({
      value: code,
      label: getWilayaLabel(code, locale as Locale),
    }));
    const extras = fromData
      .filter((p) => !ALGERIAN_WILAYA_CODES.includes(p as (typeof ALGERIAN_WILAYA_CODES)[number]))
      .map((p) => ({ value: p, label: p }));
    return [...codes, ...extras];
  }, [initial.provinces, locale]);

  const deliveryOptions = useMemo(() => {
    const merged = Array.from(
      new Set([...DELIVERY_COMPANIES, ...initial.deliveryCompanies]),
    );
    return merged;
  }, [initial.deliveryCompanies]);

  const hasFilters =
    query.search ||
    query.status !== "all" ||
    query.dateRange !== "all" ||
    query.paymentMethod !== "all" ||
    query.province !== "all" ||
    query.deliveryCompany !== "all";

  const isEmptyStore = initial.total === 0 && !hasFilters;

  return (
    <div className="space-y-8">
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        action={
          <Button type="button" variant="outline" disabled aria-disabled>
            <Download className="size-4" aria-hidden />
            {t("export")}
          </Button>
        }
      />

      {!isEmptyStore ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-4"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                className="pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-muted-foreground start-3"
                aria-hidden
              />
              <Input
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="h-10 ps-9"
                aria-label={t("searchPlaceholder")}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFiltersOpen((open) => !open)}
            >
              <SlidersHorizontal className="size-4" aria-hidden />
              {t("filter")}
            </Button>
          </div>

          {filtersOpen ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="grid gap-3 rounded-2xl border border-border/60 bg-card p-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <FilterSelect
                label={t("filters.status")}
                value={query.status}
                onChange={(value) =>
                  pushQuery({ status: value as OrderStatus | "all", page: 1 })
                }
              >
                <option value="all">{t("filters.all")}</option>
                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {t(`status.${status}`)}
                  </option>
                ))}
              </FilterSelect>

              <FilterSelect
                label={t("filters.dateRange")}
                value={query.dateRange}
                onChange={(value) =>
                  pushQuery({ dateRange: value as DateRangePreset, page: 1 })
                }
              >
                {DATE_RANGE_PRESETS.map((preset) => (
                  <option key={preset} value={preset}>
                    {t(`filters.date.${preset}`)}
                  </option>
                ))}
              </FilterSelect>

              <FilterSelect
                label={t("filters.paymentMethod")}
                value={query.paymentMethod}
                onChange={(value) =>
                  pushQuery({
                    paymentMethod: value as PaymentMethod | "all",
                    page: 1,
                  })
                }
              >
                <option value="all">{t("filters.all")}</option>
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {t(`payment.${method}`)}
                  </option>
                ))}
              </FilterSelect>

              <FilterSelect
                label={t("filters.province")}
                value={query.province}
                onChange={(value) => pushQuery({ province: value, page: 1 })}
              >
                <option value="all">{t("filters.all")}</option>
                {provinceOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </FilterSelect>

              <FilterSelect
                label={t("filters.deliveryCompany")}
                value={query.deliveryCompany}
                onChange={(value) =>
                  pushQuery({ deliveryCompany: value, page: 1 })
                }
              >
                <option value="all">{t("filters.all")}</option>
                {deliveryOptions.map((company) => (
                  <option key={company} value={company}>
                    {t(`delivery.${company}` as Parameters<typeof t>[0])}
                  </option>
                ))}
              </FilterSelect>

              {hasFilters ? (
                <div className="sm:col-span-2 lg:col-span-3">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSearchDraft("");
                      pushQuery({
                        search: "",
                        status: "all",
                        dateRange: "all",
                        paymentMethod: "all",
                        province: "all",
                        deliveryCompany: "all",
                        page: 1,
                      });
                    }}
                  >
                    {t("filters.clear")}
                  </Button>
                </div>
              ) : null}
            </motion.div>
          ) : null}
        </motion.div>
      ) : null}

      <div className={pending ? "opacity-60 transition-opacity" : undefined}>
        {initial.items.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title={
              hasFilters ? t("emptyFilteredTitle") : t("emptyTitle")
            }
            description={
              hasFilters
                ? t("emptyFilteredDescription")
                : t("emptyDescription")
            }
            action={
              hasFilters
                ? undefined
                : {
                    label: t("emptyAction"),
                    href: "/dashboard/products",
                  }
            }
          />
        ) : (
          <>
            <OrderTable items={initial.items} locale={locale} />
            <OrderMobileCards items={initial.items} locale={locale} />
            <div className="mt-4">
              <OrderPagination
                page={query.page}
                pageSize={query.pageSize}
                total={initial.total}
                onPageChange={(page) => pushQuery({ page })}
                onPageSizeChange={(pageSize) =>
                  pushQuery({ pageSize, page: 1 })
                }
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="space-y-1.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <select
        className="flex h-10 w-full rounded-xl border border-border/60 bg-surface-elevated/50 px-3 text-sm"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {children}
      </select>
    </label>
  );
}
