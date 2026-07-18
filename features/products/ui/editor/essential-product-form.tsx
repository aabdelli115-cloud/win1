"use client";

import { useTranslations } from "next-intl";
import { Rocket } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  PRODUCT_CURRENCY_LABEL,
} from "@/features/products/lib/constants";
import { parseAmountInput } from "@/features/products/lib/format";
import type { ProductFormValues } from "@/features/products/lib/types";
import { Field } from "@/features/products/ui/editor/field";
import { SectionImages } from "@/features/products/ui/editor/section-images";
import { SectionVariants } from "@/features/products/ui/editor/section-variants";

type EssentialProductFormProps = {
  storeId: string;
  values: ProductFormValues;
  onChange: (patch: Partial<ProductFormValues>) => void;
  onPublish: () => void;
  publishing: boolean;
  canPublish: boolean;
};

export function EssentialProductForm({
  storeId,
  values,
  onChange,
  onPublish,
  publishing,
  canPublish,
}: EssentialProductFormProps) {
  const t = useTranslations("products");

  return (
    <section className="winmax-card space-y-10 p-6 sm:p-10">
      <header className="space-y-2">
        <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
          {t("editor.essentialTitle")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("editor.essentialHint")}</p>
      </header>

      <Field label={t("fields.name")} htmlFor="product-name">
        <Input
          id="product-name"
          value={values.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder={t("fields.namePlaceholder")}
          className="h-12 text-base"
          autoComplete="off"
        />
      </Field>

      <Field
        label={t("fields.shortDescription")}
        htmlFor="product-short"
        hint={t("fields.shortDescriptionHint")}
      >
        <Textarea
          id="product-short"
          value={values.shortDescription}
          onChange={(e) => onChange({ shortDescription: e.target.value })}
          placeholder={t("fields.shortDescriptionPlaceholder")}
          className="min-h-[96px] text-base"
        />
      </Field>

      <SectionImages storeId={storeId} values={values} onChange={onChange} embedded />

      <Field label={t("fields.price")} htmlFor="product-price">
        <div className="relative max-w-md">
          <Input
            id="product-price"
            inputMode="numeric"
            value={values.priceAmount || ""}
            onChange={(e) =>
              onChange({ priceAmount: parseAmountInput(e.target.value) })
            }
            className="h-14 pe-16 text-2xl font-semibold tabular-nums"
            placeholder="0"
          />
          <span className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
            {PRODUCT_CURRENCY_LABEL}
          </span>
        </div>
      </Field>

      <SectionVariants values={values} onChange={onChange} embedded />

      <div className="border-t border-border/60 pt-8">
        <Button
          type="button"
          size="lg"
          className="h-14 w-full max-w-md gap-2 text-base font-semibold sm:w-auto sm:min-w-[220px]"
          disabled={!canPublish || publishing}
          onClick={onPublish}
        >
          <Rocket className="size-5" aria-hidden />
          {t("editor.publish")}
        </Button>
        <p className="mt-3 max-w-md text-xs text-muted-foreground">
          {t("editor.publishHint")}
        </p>
      </div>
    </section>
  );
}
