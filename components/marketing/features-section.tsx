"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  Globe,
  Package,
  Shield,
  Smartphone,
  Zap,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { fadeInUp, staggerContainer } from "@/shared/lib/motion";
import { accentIconStyles } from "@/shared/config/design-tokens";
import { cn } from "@/shared/lib/utils";

const featureKeys = ["store", "speed", "mobile", "analytics", "security", "global"] as const;

const featureIcons = {
  store: Package,
  speed: Zap,
  mobile: Smartphone,
  analytics: BarChart3,
  security: Shield,
  global: Globe,
} as const;

const featureAccents = {
  store: accentIconStyles.blue,
  speed: accentIconStyles.amber,
  mobile: accentIconStyles.purple,
  analytics: accentIconStyles.green,
  security: accentIconStyles.blue,
  global: accentIconStyles.purple,
} as const;

export function FeaturesSection() {
  const t = useTranslations("landing.features");

  return (
    <section className="winmax-section bg-white">
      <div className="winmax-container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">
            {t("title")}{" "}
            <span className="text-primary">{t("titleHighlight")}</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">{t("description")}</p>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {featureKeys.map((key, i) => {
            const Icon = featureIcons[key];
            return (
              <motion.div key={key} variants={fadeInUp} custom={i}>
                <Card
                  className={cn(
                    "group h-full border-border bg-white transition-all duration-300",
                    "hover:-translate-y-0.5 hover:border-primary/15 hover:shadow-soft-lg",
                  )}
                >
                  <CardContent className="p-6">
                    <div
                      className={cn(
                        "mb-4 flex size-12 items-center justify-center rounded-xl",
                        featureAccents[key],
                      )}
                    >
                      <Icon className="size-6" aria-hidden />
                    </div>
                    <h3 className="text-lg font-bold text-foreground">
                      {t(`items.${key}.title`)}
                    </h3>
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
    </section>
  );
}
