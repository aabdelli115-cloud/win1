"use client";

import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PageSeo } from "@/features/pages/lib/types";

type SeoPanelProps = {
  seo: PageSeo;
  slug: string;
  onSeoChange: (seo: PageSeo) => void;
  onSlugChange: (slug: string) => void;
};

type SeoFormValues = PageSeo & { slugField: string };

export function SeoPanel({
  seo,
  slug,
  onSeoChange,
  onSlugChange,
}: SeoPanelProps) {
  const t = useTranslations("pages");

  const form = useForm<SeoFormValues>({
    defaultValues: {
      ...seo,
      slugField: slug,
    },
  });

  useEffect(() => {
    form.reset({ ...seo, slugField: slug });
  }, [seo, slug, form]);

  useEffect(() => {
    const subscription = form.watch((values) => {
      const { slugField, ...seoValues } = values;
      onSeoChange(seoValues as PageSeo);
      if (slugField && slugField !== slug) {
        onSlugChange(slugField);
      }
    });
    return () => subscription.unsubscribe();
  }, [form, onSeoChange, onSlugChange, slug]);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="slug">{t("seo.slug")}</Label>
        <Input id="slug" {...form.register("slugField")} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="metaTitle">{t("seo.metaTitle")}</Label>
        <Input id="metaTitle" {...form.register("metaTitle")} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="metaDescription">{t("seo.metaDescription")}</Label>
        <Textarea
          id="metaDescription"
          rows={3}
          {...form.register("metaDescription")}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="ogTitle">{t("seo.ogTitle")}</Label>
        <Input id="ogTitle" {...form.register("ogTitle")} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="ogDescription">{t("seo.ogDescription")}</Label>
        <Textarea id="ogDescription" rows={2} {...form.register("ogDescription")} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="ogImage">{t("seo.ogImage")}</Label>
        <Input id="ogImage" {...form.register("ogImage")} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="twitterTitle">{t("seo.twitterTitle")}</Label>
        <Input id="twitterTitle" {...form.register("twitterTitle")} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="twitterDescription">{t("seo.twitterDescription")}</Label>
        <Textarea
          id="twitterDescription"
          rows={2}
          {...form.register("twitterDescription")}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="canonicalUrl">{t("seo.canonical")}</Label>
        <Input id="canonicalUrl" {...form.register("canonicalUrl")} />
      </div>
      <div className="rounded-lg border border-border bg-muted/30 p-3">
        <p className="text-xs font-medium text-muted-foreground">
          {t("seo.preview")}
        </p>
        <p className="mt-2 text-sm font-medium text-primary">
          {form.watch("metaTitle") || form.watch("ogTitle") || slug}
        </p>
        <p className="text-xs text-muted-foreground">/p/{slug}</p>
        <p className="mt-1 line-clamp-2 text-xs">
          {form.watch("metaDescription") || form.watch("ogDescription")}
        </p>
      </div>
    </div>
  );
}
