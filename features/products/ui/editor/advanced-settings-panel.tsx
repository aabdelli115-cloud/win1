"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  PRODUCT_CURRENCY_LABEL,
} from "@/features/products/lib/constants";
import { parseAmountInput } from "@/features/products/lib/format";
import type { ProductDimensions, ProductFormValues } from "@/features/products/lib/types";
import { Field } from "@/features/products/ui/editor/field";
import { ToggleSwitch } from "@/features/products/ui/editor/toggle-switch";
import { cn } from "@/shared/lib/utils";

type AdvancedSettingsPanelProps = {
  values: ProductFormValues;
  onChange: (patch: Partial<ProductFormValues>) => void;
  storeSlug: string;
};

function parseOptionalNumber(raw: string): number | null {
  if (!raw.trim()) return null;
  const n = Number.parseFloat(raw.replace(/,/g, "."));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function AdvancedSettingsPanel({
  values,
  onChange,
  storeSlug,
}: AdvancedSettingsPanelProps) {
  const t = useTranslations("products");
  const [open, setOpen] = useState(false);

  function setDimensions(patch: Partial<ProductDimensions>) {
    onChange({ dimensions: { ...values.dimensions, ...patch } });
  }

  function addTag(raw: string) {
    const tag = raw.trim();
    if (!tag || values.tags.includes(tag)) return;
    onChange({ tags: [...values.tags, tag] });
  }

  const seoTitle =
    values.seoTitle.trim() || values.name.trim() || t("seo.previewTitleFallback");
  const seoDescription =
    values.seoDescription.trim() ||
    values.shortDescription.trim() ||
    t("seo.previewDescriptionFallback");
  const seoUrl = `https://${storeSlug}.winmax.dz/products/${values.slug || "product"}`;

  return (
    <section className="winmax-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-start transition-colors hover:bg-muted/30 sm:px-8"
        aria-expanded={open}
      >
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight">
            {t("editor.advancedTitle")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("editor.advancedHint")}</p>
        </div>
        <ChevronDown
          className={cn(
            "size-5 shrink-0 text-muted-foreground transition-transform duration-300",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-10 border-t border-border/60 px-6 py-8 sm:px-8">
              <div className="space-y-5">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("editor.sections.seo")}
                </h3>
                <Field label={t("fields.seoTitle")} htmlFor="adv-seo-title">
                  <Input
                    id="adv-seo-title"
                    value={values.seoTitle}
                    onChange={(e) => onChange({ seoTitle: e.target.value })}
                    maxLength={70}
                  />
                </Field>
                <Field label={t("fields.seoDescription")} htmlFor="adv-seo-desc">
                  <Textarea
                    id="adv-seo-desc"
                    value={values.seoDescription}
                    onChange={(e) => onChange({ seoDescription: e.target.value })}
                    maxLength={160}
                    className="min-h-[88px]"
                  />
                </Field>
                <Field label={t("fields.seoUrl")} htmlFor="adv-seo-slug">
                  <div className="flex overflow-hidden rounded-xl border border-border/60 bg-surface-elevated/50">
                    <span className="hidden items-center border-e border-border/60 px-3 text-xs text-muted-foreground sm:flex">
                      /products/
                    </span>
                    <Input
                      id="adv-seo-slug"
                      value={values.slug}
                      onChange={(e) =>
                        onChange({
                          slug: e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9-]/g, "-")
                            .replace(/-+/g, "-"),
                        })
                      }
                      className="border-0 bg-transparent shadow-none focus-visible:ring-0"
                    />
                  </div>
                </Field>
                <div className="rounded-2xl border border-border/60 bg-surface-blue/40 p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {t("seo.preview")}
                  </p>
                  <p className="mt-2 truncate text-sm text-emerald-600">{seoUrl}</p>
                  <p className="mt-1 font-medium text-primary line-clamp-1">{seoTitle}</p>
                  <p className="text-sm text-muted-foreground line-clamp-2">{seoDescription}</p>
                </div>
              </div>

              <div className="space-y-5">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("editor.sections.inventory")}
                </h3>
                <ToggleSwitch
                  checked={values.trackInventory}
                  onChange={(trackInventory) => onChange({ trackInventory })}
                  label={t("fields.trackInventory")}
                  description={t("fields.trackInventoryHint")}
                />
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label={t("fields.sku")} htmlFor="adv-sku">
                    <Input
                      id="adv-sku"
                      value={values.sku}
                      onChange={(e) => onChange({ sku: e.target.value })}
                    />
                  </Field>
                  <Field label={t("fields.barcode")} htmlFor="adv-barcode">
                    <Input
                      id="adv-barcode"
                      value={values.barcode}
                      onChange={(e) => onChange({ barcode: e.target.value })}
                    />
                  </Field>
                </div>
                {values.trackInventory ? (
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label={t("fields.quantity")} htmlFor="adv-qty">
                      <Input
                        id="adv-qty"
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
                    <Field label={t("fields.lowStock")} htmlFor="adv-low">
                      <Input
                        id="adv-low"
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
              </div>

              <div className="space-y-5">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("editor.organizationTitle")}
                </h3>
                <Field label={t("fields.brand")} htmlFor="adv-brand">
                  <Input
                    id="adv-brand"
                    value={values.brand}
                    onChange={(e) => onChange({ brand: e.target.value })}
                  />
                </Field>
                <Field label={t("fields.tags")} hint={t("fields.tagsHint")}>
                  <div className="flex flex-wrap gap-2 rounded-xl border border-border/60 bg-surface-elevated/40 p-3">
                    {values.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() =>
                            onChange({ tags: values.tags.filter((x) => x !== tag) })
                          }
                          className="rounded p-0.5 hover:bg-primary/20"
                          aria-label={t("fields.removeTag", { tag })}
                        >
                          <X className="size-3" />
                        </button>
                      </span>
                    ))}
                    <Input
                      className="h-8 min-w-[10rem] flex-1 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
                      placeholder={t("fields.tagsPlaceholder")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === ",") {
                          e.preventDefault();
                          addTag(e.currentTarget.value.replace(/,/g, ""));
                          e.currentTarget.value = "";
                        }
                      }}
                      onBlur={(e) => {
                        if (e.target.value.trim()) {
                          addTag(e.target.value);
                          e.target.value = "";
                        }
                      }}
                    />
                  </div>
                </Field>
              </div>

              <div className="space-y-5">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("editor.shippingTitle")}
                </h3>
                <Field label={t("fields.weight")} htmlFor="adv-weight">
                  <Input
                    id="adv-weight"
                    inputMode="decimal"
                    value={values.dimensions.weightGrams ?? ""}
                    onChange={(e) =>
                      setDimensions({ weightGrams: parseOptionalNumber(e.target.value) })
                    }
                    placeholder={t("fields.weightPlaceholder")}
                  />
                </Field>
                <div className="grid gap-5 sm:grid-cols-3">
                  <Field label={t("fields.length")} htmlFor="adv-length">
                    <Input
                      id="adv-length"
                      inputMode="decimal"
                      value={values.dimensions.lengthCm ?? ""}
                      onChange={(e) =>
                        setDimensions({ lengthCm: parseOptionalNumber(e.target.value) })
                      }
                    />
                  </Field>
                  <Field label={t("fields.width")} htmlFor="adv-width">
                    <Input
                      id="adv-width"
                      inputMode="decimal"
                      value={values.dimensions.widthCm ?? ""}
                      onChange={(e) =>
                        setDimensions({ widthCm: parseOptionalNumber(e.target.value) })
                      }
                    />
                  </Field>
                  <Field label={t("fields.height")} htmlFor="adv-height">
                    <Input
                      id="adv-height"
                      inputMode="decimal"
                      value={values.dimensions.heightCm ?? ""}
                      onChange={(e) =>
                        setDimensions({ heightCm: parseOptionalNumber(e.target.value) })
                      }
                    />
                  </Field>
                </div>
              </div>

              <div className="space-y-5">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("editor.pricingAdvancedTitle")}
                </h3>
                <Field label={t("fields.cost")} htmlFor="adv-cost" hint={t("fields.costHint")}>
                  <div className="relative max-w-sm">
                    <Input
                      id="adv-cost"
                      inputMode="numeric"
                      value={values.costPriceAmount ?? ""}
                      onChange={(e) => {
                        const raw = e.target.value;
                        onChange({
                          costPriceAmount: raw === "" ? null : parseAmountInput(raw),
                        });
                      }}
                      className="pe-14"
                    />
                    <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                      {PRODUCT_CURRENCY_LABEL}
                    </span>
                  </div>
                </Field>
                <Field
                  label={t("fields.schedulePublish")}
                  htmlFor="adv-schedule"
                  hint={t("fields.schedulePublishHint")}
                >
                  <Input
                    id="adv-schedule"
                    type="datetime-local"
                    value={
                      values.publishedAt
                        ? new Date(values.publishedAt).toISOString().slice(0, 16)
                        : ""
                    }
                    onChange={(e) =>
                      onChange({
                        publishedAt: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : null,
                      })
                    }
                  />
                </Field>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
