"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ImageIcon, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import {
  LANDING_PAGE_AI_FEATURES,
  LANDING_PAGE_MIN_HEIGHT,
  LANDING_PAGE_MIN_WIDTH,
  LANDING_PAGE_SECTIONS,
  LANDING_PAGE_TEMPLATES,
  checkLandingPageImageResolutions,
  hasLandingPageReadyImage,
  type LandingImageResolution,
} from "@/features/products/lib/landing-page";
import type { ProductFormValues, ProductLandingPage } from "@/features/products/lib/types";
import { Field } from "@/features/products/ui/editor/field";
import { ToggleSwitch } from "@/features/products/ui/editor/toggle-switch";
import { cn } from "@/shared/lib/utils";

type LandingPageCardProps = {
  values: ProductFormValues;
  onChange: (patch: Partial<ProductFormValues>) => void;
};

export function LandingPageCard({ values, onChange }: LandingPageCardProps) {
  const t = useTranslations("products");
  const [resolutions, setResolutions] = useState<LandingImageResolution[]>([]);
  const aiReady = LANDING_PAGE_AI_FEATURES.some((f) => !f.enabled);

  function patchLanding(page: Partial<ProductLandingPage>) {
    onChange({ landingPage: { ...values.landingPage, ...page } });
  }

  function toggleSection(section: (typeof LANDING_PAGE_SECTIONS)[number]) {
    const sections = values.landingPage.sections.includes(section)
      ? values.landingPage.sections.filter((s) => s !== section)
      : [...values.landingPage.sections, section];
    patchLanding({ sections });
  }

  useEffect(() => {
    if (!values.landingPage.enabled || values.images.length === 0) {
      setResolutions([]);
      return;
    }

    let cancelled = false;
    void checkLandingPageImageResolutions(values.images).then((result) => {
      if (!cancelled) setResolutions(result);
    });

    return () => {
      cancelled = true;
    };
  }, [values.images, values.landingPage.enabled]);

  const imageReady = hasLandingPageReadyImage(resolutions);
  const showImageWarning =
    values.landingPage.enabled && values.images.length > 0 && !imageReady;

  return (
    <section className="winmax-card space-y-6 p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/10">
              <Sparkles className="size-5 text-primary" aria-hidden />
            </div>
            <h2 className="font-display text-xl font-semibold tracking-tight">
              {t("landingPage.title")}
            </h2>
          </div>
          <p className="max-w-xl text-sm text-muted-foreground">
            {t("landingPage.description")}
          </p>
        </div>
        {aiReady ? (
          <span className="rounded-lg border border-border/60 px-2.5 py-1 text-[11px] text-muted-foreground">
            {t("landingPage.aiSoon")}
          </span>
        ) : null}
      </div>

      <ToggleSwitch
        checked={values.landingPage.enabled}
        onChange={(enabled) => patchLanding({ enabled })}
        label={t("landingPage.enable")}
        description={t("landingPage.enableHint")}
      />

      <AnimatePresence initial={false}>
        {values.landingPage.enabled ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6 overflow-hidden"
          >
            <div className="flex gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-4">
              <ImageIcon className="size-5 shrink-0 text-primary" aria-hidden />
              <div className="space-y-1 text-sm">
                <p className="font-medium text-foreground">{t("landingPage.uploadNoticeTitle")}</p>
                <p className="text-muted-foreground">
                  {t("landingPage.uploadNotice", {
                    width: LANDING_PAGE_MIN_WIDTH,
                    height: LANDING_PAGE_MIN_HEIGHT,
                  })}
                </p>
              </div>
            </div>

            {showImageWarning ? (
              <p className="rounded-2xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-700 dark:text-amber-400">
                {t("landingPage.imageWarning")}
              </p>
            ) : null}

            <Field label={t("landingPage.template")} htmlFor="lp-template">
              <select
                id="lp-template"
                className="flex h-11 w-full max-w-md rounded-xl border border-border/60 bg-card px-4 text-sm"
                value={values.landingPage.template}
                onChange={(e) =>
                  patchLanding({
                    template: e.target.value as ProductLandingPage["template"],
                  })
                }
              >
                {LANDING_PAGE_TEMPLATES.map((template) => (
                  <option key={template} value={template}>
                    {t(`landingPage.templates.${template}`)}
                  </option>
                ))}
              </select>
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t("landingPage.primaryColor")} htmlFor="lp-color">
                <div className="flex items-center gap-3">
                  <input
                    id="lp-color"
                    type="color"
                    value={values.landingPage.primaryColor}
                    onChange={(e) => patchLanding({ primaryColor: e.target.value })}
                    className="size-11 cursor-pointer rounded-xl border border-border/60 bg-card p-1"
                  />
                  <Input
                    value={values.landingPage.primaryColor}
                    onChange={(e) => patchLanding({ primaryColor: e.target.value })}
                    className="font-mono text-sm"
                  />
                </div>
              </Field>
              <Field label={t("landingPage.cta")} htmlFor="lp-cta">
                <Input
                  id="lp-cta"
                  value={values.landingPage.ctaLabel}
                  onChange={(e) => patchLanding({ ctaLabel: e.target.value })}
                  placeholder={t("landingPage.ctaPlaceholder")}
                />
              </Field>
            </div>

            <Field label={t("landingPage.sections")} hint={t("landingPage.sectionsHint")}>
              <div className="flex flex-wrap gap-2">
                {LANDING_PAGE_SECTIONS.map((section) => {
                  const active = values.landingPage.sections.includes(section);
                  return (
                    <button
                      key={section}
                      type="button"
                      onClick={() => toggleSection(section)}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {t(`landingPage.sectionLabels.${section}`)}
                    </button>
                  );
                })}
              </div>
            </Field>

            <div className="grid gap-3 sm:grid-cols-2">
              <ToggleSwitch
                checked={values.landingPage.faqEnabled}
                onChange={(faqEnabled) => patchLanding({ faqEnabled })}
                label={t("landingPage.faq")}
              />
              <ToggleSwitch
                checked={values.landingPage.reviewsEnabled}
                onChange={(reviewsEnabled) => patchLanding({ reviewsEnabled })}
                label={t("landingPage.reviews")}
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
