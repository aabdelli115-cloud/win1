"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import type { ProductFormValues } from "@/features/products/lib/types";
import { Field } from "@/features/products/ui/editor/field";
import { SectionCard } from "@/features/products/ui/editor/section-card";
import { cn } from "@/shared/lib/utils";

type SectionInventoryProps = {
  values: ProductFormValues;
  onChange: (patch: Partial<ProductFormValues>) => void;
};

export function SectionInventory({ values, onChange }: SectionInventoryProps) {
  const t = useTranslations("products");

  return (
    <SectionCard
      id="inventory"
      title={t("editor.sections.inventory")}
      description={t("editor.sections.inventoryHint")}
    >
      <button
        type="button"
        role="switch"
        aria-checked={values.trackInventory}
        onClick={() => onChange({ trackInventory: !values.trackInventory })}
        className="flex w-full items-center justify-between gap-4 rounded-2xl border border-border/60 bg-surface-elevated/40 px-4 py-3 text-start transition-colors hover:border-primary/25"
      >
        <div>
          <p className="text-sm font-medium">{t("fields.trackInventory")}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t("fields.trackInventoryHint")}
          </p>
        </div>
        <span
          className={cn(
            "relative h-6 w-11 rounded-full transition-colors",
            values.trackInventory ? "bg-primary" : "bg-muted",
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform",
              values.trackInventory ? "start-5" : "start-0.5",
            )}
          />
        </span>
      </button>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("fields.sku")} htmlFor="product-sku">
          <Input
            id="product-sku"
            value={values.sku}
            onChange={(e) => onChange({ sku: e.target.value })}
            placeholder={t("fields.skuPlaceholder")}
          />
        </Field>
        <Field label={t("fields.barcode")} htmlFor="product-barcode">
          <Input
            id="product-barcode"
            value={values.barcode}
            onChange={(e) => onChange({ barcode: e.target.value })}
            placeholder={t("fields.barcodePlaceholder")}
          />
        </Field>
      </div>

      {values.trackInventory ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t("fields.quantity")} htmlFor="product-qty">
            <Input
              id="product-qty"
              inputMode="numeric"
              value={values.inventoryQuantity}
              onChange={(e) =>
                onChange({
                  inventoryQuantity: Math.max(
                    0,
                    Number.parseInt(e.target.value.replace(/\D/g, "") || "0", 10),
                  ),
                })
              }
            />
          </Field>
          <Field
            label={t("fields.lowStock")}
            htmlFor="product-low-stock"
            hint={t("fields.lowStockHint")}
          >
            <Input
              id="product-low-stock"
              inputMode="numeric"
              value={values.lowStockThreshold}
              onChange={(e) =>
                onChange({
                  lowStockThreshold: Math.max(
                    0,
                    Number.parseInt(e.target.value.replace(/\D/g, "") || "0", 10),
                  ),
                })
              }
            />
          </Field>
        </div>
      ) : null}
    </SectionCard>
  );
}
