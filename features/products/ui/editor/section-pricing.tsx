"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import {
  PRODUCT_CURRENCY,
  PRODUCT_CURRENCY_LABEL,
} from "@/features/products/lib/constants";
import {
  calcMarginPercent,
  calcProfit,
  formatDzd,
  parseAmountInput,
} from "@/features/products/lib/format";
import type { ProductFormValues } from "@/features/products/lib/types";
import { Field } from "@/features/products/ui/editor/field";
import { SectionCard } from "@/features/products/ui/editor/section-card";

type SectionPricingProps = {
  values: ProductFormValues;
  onChange: (patch: Partial<ProductFormValues>) => void;
  locale: string;
};

export function SectionPricing({ values, onChange, locale }: SectionPricingProps) {
  const t = useTranslations("products");
  const profit = calcProfit(values.priceAmount, values.costPriceAmount);
  const margin = calcMarginPercent(values.priceAmount, values.costPriceAmount);

  return (
    <SectionCard
      id="pricing"
      title={t("editor.sections.pricing")}
      description={t("editor.sections.pricingHint")}
    >
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label={t("fields.price")} htmlFor="product-price">
          <div className="relative">
            <Input
              id="product-price"
              inputMode="numeric"
              value={values.priceAmount || ""}
              onChange={(e) =>
                onChange({ priceAmount: parseAmountInput(e.target.value) })
              }
              className="pe-14"
              placeholder="0"
            />
            <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
              {PRODUCT_CURRENCY_LABEL}
            </span>
          </div>
        </Field>

        <Field
          label={t("fields.compareAt")}
          htmlFor="product-compare"
          hint={t("fields.compareAtHint")}
        >
          <div className="relative">
            <Input
              id="product-compare"
              inputMode="numeric"
              value={values.compareAtPriceAmount ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                onChange({
                  compareAtPriceAmount: raw === "" ? null : parseAmountInput(raw),
                });
              }}
              className="pe-14"
              placeholder="0"
            />
            <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
              {PRODUCT_CURRENCY_LABEL}
            </span>
          </div>
        </Field>

        <Field
          label={t("fields.cost")}
          htmlFor="product-cost"
          hint={t("fields.costHint")}
        >
          <div className="relative">
            <Input
              id="product-cost"
              inputMode="numeric"
              value={values.costPriceAmount ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                onChange({
                  costPriceAmount: raw === "" ? null : parseAmountInput(raw),
                });
              }}
              className="pe-14"
              placeholder="0"
            />
            <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
              {PRODUCT_CURRENCY_LABEL}
            </span>
          </div>
        </Field>
      </div>

      <div className="rounded-2xl border border-primary/15 bg-primary/5 p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">
          {t("pricing.profitPreview")}
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">{t("pricing.price")}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {formatDzd(values.priceAmount, locale)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{t("pricing.profit")}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {profit == null ? "—" : formatDzd(profit, locale)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{t("pricing.margin")}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {margin == null ? "—" : `${margin}%`}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          {t("pricing.currencyNote", { currency: PRODUCT_CURRENCY })}
        </p>
      </div>
    </SectionCard>
  );
}
