"use client";

import { motion } from "framer-motion";
import { Rocket, Palette, Store } from "lucide-react";
import { useTranslations } from "next-intl";
import { fadeInUp, staggerContainer } from "@/shared/lib/motion";

const stepKeys = ["signup", "customize", "launch"] as const;

const stepIcons = {
  signup: Store,
  customize: Palette,
  launch: Rocket,
} as const;

const stepColors = {
  signup: "bg-primary/10 text-primary ring-primary/20",
  customize: "bg-purple/10 text-purple ring-purple/20",
  launch: "bg-success/10 text-success ring-success/20",
} as const;

export function HowItWorks() {
  const t = useTranslations("landing.howItWorks");

  return (
    <section className="winmax-section bg-surface">
      <div className="winmax-container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">{t("title")}</h2>
          <p className="mt-4 text-lg text-muted-foreground">{t("description")}</p>
        </div>

        <motion.ol
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="mt-16 grid gap-8 md:grid-cols-3"
        >
          {stepKeys.map((key, i) => {
            const Icon = stepIcons[key];
            return (
              <motion.li key={key} variants={fadeInUp} custom={i} className="relative list-none">
                {i < stepKeys.length - 1 && (
                  <span
                    className="absolute top-10 hidden h-px w-full bg-border md:block md:w-[calc(100%+2rem)] md:start-1/2"
                    aria-hidden
                  />
                )}
                <div className="relative flex flex-col items-center text-center">
                  <div
                    className={`mb-5 flex size-14 items-center justify-center rounded-2xl ring-1 ${stepColors[key]}`}
                  >
                    <Icon className="size-6" aria-hidden />
                  </div>
                  <span className="mb-2 text-xs font-bold uppercase tracking-wider text-primary">
                    {t("stepLabel", { step: i + 1 })}
                  </span>
                  <h3 className="text-lg font-bold">{t(`steps.${key}.title`)}</h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                    {t(`steps.${key}.description`)}
                  </p>
                </div>
              </motion.li>
            );
          })}
        </motion.ol>
      </div>
    </section>
  );
}
