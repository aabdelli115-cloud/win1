"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/components/ui/button";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { siteConfig } from "@/shared/config/site";
import { fadeInUp } from "@/shared/lib/motion";

export function LandingPricing() {
  const t = useTranslations("landing.pricing");

  return (
    <section className="winmax-section bg-surface">
      <div className="winmax-container">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-bold sm:text-4xl">{t("title")}</h2>
          <p className="mt-4 text-lg text-muted-foreground">{t("description")}</p>
        </motion.div>
        <div className="mt-16">
          <PricingCards />
        </div>
      </div>
    </section>
  );
}

export function LandingCta() {
  const t = useTranslations("landing.cta");

  return (
    <section className="winmax-section bg-white">
      <div className="winmax-container">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="rounded-3xl border border-primary/10 bg-primary px-8 py-16 text-center shadow-primary sm:px-16 sm:py-20"
        >
          <div className="mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">{t("title")}</h2>
            <p className="mt-4 text-lg text-white/90">{t("description")}</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="xl"
                variant="secondary"
                className="min-w-[190px] bg-white text-primary hover:bg-white/95"
                asChild
              >
                <Link href={siteConfig.routes.auth.register}>
                  {t("primary")}
                  <ArrowRight className="flip-rtl" />
                </Link>
              </Button>
              <Button
                size="xl"
                variant="outline"
                className="min-w-[190px] border-white/40 bg-transparent text-white hover:bg-white/10"
                asChild
              >
                <Link href="/contact">{t("secondary")}</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
