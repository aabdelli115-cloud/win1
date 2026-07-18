"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import {
  Zap,
  Shield,
  Globe,
  Palette,
  BarChart3,
  Headphones,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { fadeInUp, staggerContainer } from "@/shared/lib/motion";

const featureKeys = [
  "performance",
  "themes",
  "commerce",
  "security",
  "analytics",
  "support",
] as const;

const iconMap: Record<(typeof featureKeys)[number], LucideIcon> = {
  performance: Zap,
  themes: Palette,
  commerce: Globe,
  security: Shield,
  analytics: BarChart3,
  support: Headphones,
};

export function FeaturesGrid() {
  const t = useTranslations("features");

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {featureKeys.map((key, i) => {
        const Icon = iconMap[key];
        return (
          <motion.div key={key} variants={fadeInUp} custom={i}>
            <Card className="group h-full border-transparent transition-all duration-300 hover:border-primary/20 hover:shadow-soft-lg">
              <CardContent className="p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 transition-colors group-hover:bg-primary group-hover:text-white">
                  <Icon className="h-6 w-6 text-primary group-hover:text-white" />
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
  );
}
