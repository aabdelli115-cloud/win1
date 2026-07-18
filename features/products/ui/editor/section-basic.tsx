"use client";

import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PRODUCT_CATEGORIES } from "@/features/products/lib/constants";
import type { ProductFormValues } from "@/features/products/lib/types";
import { Field } from "@/features/products/ui/editor/field";
import { SectionCard } from "@/features/products/ui/editor/section-card";
import { PRODUCT_AI_ASSISTANTS } from "@/features/products/lib/ai";

type SectionBasicProps = {
  values: ProductFormValues;
  onChange: (patch: Partial<ProductFormValues>) => void;
};

export function SectionBasic({ values, onChange }: SectionBasicProps) {
  const t = useTranslations("products");
  const aiReady = PRODUCT_AI_ASSISTANTS.find((a) => a.id === "product-description");

  function addTag(raw: string) {
    const tag = raw.trim();
    if (!tag || values.tags.includes(tag)) return;
    onChange({ tags: [...values.tags, tag] });
  }

  return (
    <SectionCard
      id="basic"
      title={t("editor.sections.basic")}
      description={t("editor.sections.basicHint")}
      action={
        aiReady && !aiReady.enabled ? (
          <span className="rounded-lg border border-border/60 px-2.5 py-1 text-[11px] text-muted-foreground">
            {t("ai.comingSoon")}
          </span>
        ) : null
      }
    >
      <Field label={t("fields.name")} htmlFor="product-name">
        <Input
          id="product-name"
          value={values.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder={t("fields.namePlaceholder")}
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
          className="min-h-[88px]"
        />
      </Field>

      <Field
        label={t("fields.description")}
        htmlFor="product-description"
        hint={t("fields.descriptionHint")}
      >
        <Textarea
          id="product-description"
          value={values.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder={t("fields.descriptionPlaceholder")}
          className="min-h-[180px]"
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("fields.category")} htmlFor="product-category">
          <select
            id="product-category"
            className="flex h-11 w-full rounded-xl border border-border/60 bg-surface-elevated/50 px-4 text-sm"
            value={values.category}
            onChange={(e) => onChange({ category: e.target.value })}
          >
            <option value="">{t("fields.categoryPlaceholder")}</option>
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t(`categories.${cat}`)}
              </option>
            ))}
          </select>
        </Field>

        <Field label={t("fields.brand")} htmlFor="product-brand">
          <Input
            id="product-brand"
            value={values.brand}
            onChange={(e) => onChange({ brand: e.target.value })}
            placeholder={t("fields.brandPlaceholder")}
          />
        </Field>
      </div>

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
    </SectionCard>
  );
}
