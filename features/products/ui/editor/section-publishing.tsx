"use client";

import { useTranslations } from "next-intl";
import { Archive, EyeOff, Rocket } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { ProductFormValues, ProductStatus } from "@/features/products/lib/types";
import { Field } from "@/features/products/ui/editor/field";
import { SectionCard } from "@/features/products/ui/editor/section-card";
import { cn } from "@/shared/lib/utils";

type SectionPublishingProps = {
  values: ProductFormValues;
  onChange: (patch: Partial<ProductFormValues>) => void;
};

const STATUS_META: Record<
  ProductStatus,
  { icon: typeof Rocket; accent: string }
> = {
  draft: { icon: EyeOff, accent: "border-border/70 hover:border-border" },
  active: { icon: Rocket, accent: "border-emerald-500/40 bg-emerald-500/5" },
  archived: { icon: Archive, accent: "border-amber-500/30 bg-amber-500/5" },
};

export function SectionPublishing({ values, onChange }: SectionPublishingProps) {
  const t = useTranslations("products");

  return (
    <SectionCard
      id="publishing"
      title={t("editor.sections.publishing")}
      description={t("editor.sections.publishingHint")}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {(["draft", "active", "archived"] as const).map((status) => {
          const meta = STATUS_META[status];
          const Icon = meta.icon;
          const selected = values.status === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() =>
                onChange({
                  status,
                  publishedAt:
                    status === "active" && !values.publishedAt
                      ? new Date().toISOString()
                      : values.publishedAt,
                })
              }
              className={cn(
                "rounded-2xl border p-4 text-start transition-all",
                meta.accent,
                selected && "ring-2 ring-primary/40",
              )}
            >
              <Icon className="size-4 text-primary" aria-hidden />
              <p className="mt-2 text-sm font-semibold">{t(`status.${status}`)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t(`publishing.hints.${status}`)}
              </p>
            </button>
          );
        })}
      </div>

      <Field
        label={t("fields.schedulePublish")}
        htmlFor="publish-at"
        hint={t("fields.schedulePublishHint")}
      >
        <Input
          id="publish-at"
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
              status: e.target.value ? values.status : values.status,
            })
          }
        />
      </Field>
    </SectionCard>
  );
}
