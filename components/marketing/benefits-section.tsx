"use client";

import { motion } from "framer-motion";
import { Clock, Headphones, TrendingUp, Zap } from "lucide-react";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { fadeInUp, staggerContainer } from "@/shared/lib/motion";
import { accentIconStyles } from "@/shared/config/design-tokens";

const benefitKeys = ["speed", "conversion", "support", "growth"] as const;
const highlightKeys = ["speed", "conversion"] as const;

const benefitIcons = {
  speed: Zap,
  conversion: TrendingUp,
  support: Headphones,
  growth: Clock,
} as const;

const benefitAccents = {
  speed: accentIconStyles.amber,
  conversion: accentIconStyles.green,
  support: accentIconStyles.purple,
  growth: accentIconStyles.blue,
} as const;

export function BenefitsSection() {
  const t = useTranslations("landing.benefits");

  return (
    <section className="winmax-section bg-white">
      <div className="winmax-container">
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl font-bold sm:text-4xl">{t("title")}</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{t("description")}</p>
            <ul className="mt-8 space-y-4">
              {highlightKeys.map((key) => (
                <li key={key} className="flex gap-3 text-foreground">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                  <span className="text-sm leading-relaxed sm:text-base">
                    {t(`highlights.${key}`)}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid gap-4 sm:grid-cols-2"
          >
            {benefitKeys.map((key, i) => {
              const Icon = benefitIcons[key];
              return (
                <motion.div key={key} variants={fadeInUp} custom={i}>
                  <Card className="h-full border-border hover:border-primary/20">
                    <CardContent className="p-5">
                      <div
                        className={`mb-4 flex size-11 items-center justify-center rounded-xl ${benefitAccents[key]}`}
                      >
                        <Icon className="size-5" aria-hidden />
                      </div>
                      <h3 className="font-bold text-foreground">{t(`items.${key}.title`)}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {t(`items.${key}.description`)}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
