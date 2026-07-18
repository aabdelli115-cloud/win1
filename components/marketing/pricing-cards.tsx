"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/shared/lib/utils";
import { fadeInUp, staggerContainer } from "@/shared/lib/motion";
import { siteConfig } from "@/shared/config/site";

const planKeys = ["starter", "growth", "enterprise"] as const;

const planFeatures = {
  starter: [
    { key: "storefront", included: true },
    { key: "products", included: true },
    { key: "analytics", included: true },
    { key: "support", included: true },
    { key: "domain", included: false },
    { key: "reports", included: false },
  ],
  growth: [
    { key: "starter", included: true },
    { key: "domain", included: true },
    { key: "analytics", included: true },
    { key: "support", included: true },
    { key: "multichannel", included: true },
    { key: "api", included: false },
  ],
  enterprise: [
    { key: "growth", included: true },
    { key: "manager", included: true },
    { key: "integrations", included: true },
    { key: "sla", included: true },
    { key: "security", included: true },
    { key: "whitelabel", included: true },
  ],
} as const;

const planHrefs: Record<(typeof planKeys)[number], string> = {
  starter: siteConfig.routes.auth.register,
  growth: siteConfig.routes.auth.register,
  enterprise: "/contact",
};

export function PricingCards() {
  const t = useTranslations("pricing");
  type PricingMessageKey = Parameters<typeof t>[0];

  const featureLabel = (
    planKey: (typeof planKeys)[number],
    featureKey: string,
  ) => t(`plans.${planKey}.features.${featureKey}` as PricingMessageKey);

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      className="grid gap-8 lg:grid-cols-3"
    >
      {planKeys.map((planKey, i) => {
        const highlighted = planKey === "growth";
        const features = planFeatures[planKey];

        return (
          <motion.div key={planKey} variants={fadeInUp} custom={i}>
            <Card
              className={cn(
                "relative h-full transition-all duration-300",
                highlighted &&
                  "border-primary shadow-primary scale-[1.02] lg:scale-105",
              )}
            >
              {highlighted && (
                <Badge className="absolute -top-3 start-1/2 -translate-x-1/2 rtl:translate-x-1/2">
                  {t("mostPopular")}
                </Badge>
              )}
              <CardHeader className="pb-4">
                <CardTitle className="text-xl">
                  {t(`plans.${planKey}.name`)}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {t(`plans.${planKey}.description`)}
                </p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-foreground">
                    {t(`plans.${planKey}.price`)}
                  </span>
                  {planKey !== "enterprise" && (
                    <span className="text-muted-foreground">{t("period")}</span>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {features.map((feature) => (
                    <li key={feature.key} className="flex items-start gap-3">
                      <Check
                        className={cn(
                          "mt-0.5 h-4 w-4 shrink-0",
                          feature.included
                            ? "text-primary"
                            : "text-muted-foreground/40",
                        )}
                      />
                      <span
                        className={cn(
                          "text-sm",
                          feature.included
                            ? "text-foreground"
                            : "text-muted-foreground/60",
                        )}
                      >
                        {featureLabel(planKey, feature.key)}
                      </span>
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full group"
                  variant={highlighted ? "default" : "outline"}
                  asChild
                >
                  <Link href={planHrefs[planKey]}>
                    {t(`plans.${planKey}.cta`)}
                    <ArrowRight className="transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
