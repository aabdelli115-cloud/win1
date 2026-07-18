"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  ShoppingCart,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/shared/config/site";
import { fadeInUp, staggerContainer } from "@/shared/lib/motion";

export function LandingHero() {
  const t = useTranslations("landing.hero");

  return (
    <section className="relative overflow-hidden bg-white">
      <div className="pointer-events-none absolute inset-0 winmax-surface-blue opacity-60" />
      <div className="winmax-container relative pb-20 pt-10 sm:pb-28 sm:pt-14">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="text-center lg:text-start"
          >
            <motion.div variants={fadeInUp} custom={0}>
              <Badge
                variant="outline"
                className="mb-6 border-primary/20 bg-white px-4 py-1.5 text-sm text-primary"
              >
                {t("badge")}
              </Badge>
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              custom={1}
              className="text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]"
            >
              {t("title")}{" "}
              <span className="text-primary">{t("titleHighlight")}</span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              custom={2}
              className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground lg:mx-0 sm:text-xl"
            >
              {t("description")}
            </motion.p>

            <motion.div
              variants={fadeInUp}
              custom={3}
              className="mt-10 flex flex-col items-center gap-4 sm:flex-row lg:justify-start"
            >
              <Button size="xl" asChild className="group min-w-[190px] shadow-primary">
                <Link href={siteConfig.routes.auth.register}>
                  {t("primaryCta")}
                  <ArrowRight className="flip-rtl transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button size="xl" variant="outline" asChild className="min-w-[190px] bg-white">
                <Link href="/pricing">{t("secondaryCta")}</Link>
              </Button>
            </motion.div>

            <motion.p
              variants={fadeInUp}
              custom={4}
              className="mt-4 text-sm text-muted-foreground"
            >
              {t("footnote")}
            </motion.p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="rounded-3xl border border-border bg-white p-3 shadow-soft-lg">
              <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{t("preview.title")}</p>
                    <p className="text-xs text-muted-foreground">{t("preview.subtitle")}</p>
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                    <Store className="size-5 text-primary" />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { icon: BarChart3, label: t("cards.sales"), value: "78,540 DA", accent: "text-success" },
                    { icon: ShoppingCart, label: t("cards.orders"), value: "128", accent: "text-primary" },
                    { icon: Users, label: t("cards.customers"), value: "2,340", accent: "text-purple" },
                    { icon: Sparkles, label: t("floating.ai"), value: t("floating.ready"), accent: "text-amber" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-border bg-white p-4 shadow-soft"
                    >
                      <div className="flex items-center gap-2">
                        <item.icon className={`size-4 ${item.accent}`} />
                        <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
                      </div>
                      <p className="mt-2 text-lg font-bold text-foreground">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -end-3 top-8 hidden rounded-2xl border border-border bg-white px-4 py-3 shadow-soft-lg lg:block"
            >
              <p className="text-xs font-medium text-success">{t("floating.launch")}</p>
              <p className="text-sm font-bold text-foreground">{t("floating.minutes")}</p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
