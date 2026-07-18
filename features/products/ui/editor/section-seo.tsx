"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ProductFormValues } from "@/features/products/lib/types";
import { Field } from "@/features/products/ui/editor/field";
import { SectionCard } from "@/features/products/ui/editor/section-card";
import { PRODUCT_AI_ASSISTANTS } from "@/features/products/lib/ai";

type SectionSeoProps = {
  values: ProductFormValues;
  onChange: (patch: Partial<ProductFormValues>) => void;
  storeSlug: string;
};

export function SectionSeo({
  values,
  onChange,
  storeSlug,
}: SectionSeoProps) {
  const t = useTranslations("products");
  const aiReady = PRODUCT_AI_ASSISTANTS.find((a) => a.id === "product-seo");

  const title = values.seoTitle.trim() || values.name.trim() || t("seo.previewTitleFallback");
  const description =
    values.seoDescription.trim() ||
    values.shortDescription.trim() ||
    t("seo.previewDescriptionFallback");
  const url = `https://${storeSlug}.winmax.dz/products/${values.slug || "product"}`;

  return (
    <SectionCard
      id="seo"
      title={t("editor.sections.seo")}
      description={t("editor.sections.seoHint")}
      action={
        aiReady && !aiReady.enabled ? (
          <span className="rounded-lg border border-border/60 px-2.5 py-1 text-[11px] text-muted-foreground">
            {t("ai.comingSoon")}
          </span>
        ) : null
      }
    >
      <Field label={t("fields.seoTitle")} htmlFor="seo-title" hint={t("fields.seoTitleHint")}>
        <Input
          id="seo-title"
          value={values.seoTitle}
          onChange={(e) => onChange({ seoTitle: e.target.value })}
          placeholder={values.name || t("fields.seoTitlePlaceholder")}
          maxLength={70}
        />
      </Field>

      <Field
        label={t("fields.seoDescription")}
        htmlFor="seo-description"
        hint={t("fields.seoDescriptionHint")}
      >
        <Textarea
          id="seo-description"
          value={values.seoDescription}
          onChange={(e) => onChange({ seoDescription: e.target.value })}
          placeholder={t("fields.seoDescriptionPlaceholder")}
          maxLength={160}
          className="min-h-[100px]"
        />
      </Field>

      <Field label={t("fields.seoUrl")} htmlFor="seo-slug" hint={t("fields.seoUrlHint")}>
        <div className="flex overflow-hidden rounded-xl border border-border/60 bg-surface-elevated/50">
          <span className="hidden items-center border-e border-border/60 px-3 text-xs text-muted-foreground sm:flex">
            /products/
          </span>
          <Input
            id="seo-slug"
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
            placeholder="product-slug"
          />
        </div>
      </Field>

      <div className="rounded-2xl border border-border/60 bg-background/60 p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {t("seo.preview")}
        </p>
        <div className="mt-3 space-y-1">
          <p className="truncate text-sm text-emerald-500/90">{url}</p>
          <p className="text-base font-medium text-sky-400 line-clamp-1">{title}</p>
          <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
        </div>
      </div>
    </SectionCard>
  );
}
