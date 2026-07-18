"use client";

import { motion } from "framer-motion";
import { ArrowRight, Bot, Sparkles, Wand2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/shared/config/site";
import { fadeInUp } from "@/shared/lib/motion";

const aiFeatureKeys = ["descriptions", "pricing", "support", "insights"] as const;

export function AiSection() {
  const t = useTranslations("landing.ai");

  return (
    <section className="winmax-section winmax-surface-blue">
      <div className="winmax-container">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <Badge variant="outline" className="mb-4 border-purple/20 bg-white text-purple">
              {t("badge")}
            </Badge>
            <h2 className="text-3xl font-bold sm:text-4xl">
              {t("title")}{" "}
              <span className="text-primary">{t("titleHighlight")}</span>
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              {t("description")}
            </p>
            <ul className="mt-8 space-y-4">
              {aiFeatureKeys.map((key) => (
                <li key={key} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-purple/10">
                    <Sparkles className="size-3.5 text-purple" />
                  </span>
                  <span className="text-foreground">{t(`features.${key}`)}</span>
                </li>
              ))}
            </ul>
            <Button size="lg" className="group mt-8" asChild>
              <Link href={siteConfig.routes.auth.register}>
                {t("cta")}
                <ArrowRight className="flip-rtl transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="rounded-3xl border border-border bg-white p-8 shadow-soft-lg">
              <div className="flex items-center gap-4 border-b border-border pb-6">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-purple/10">
                  <Bot className="size-7 text-purple" />
                </div>
                <div>
                  <p className="font-bold text-foreground">{t("assistant.name")}</p>
                  <p className="text-sm text-muted-foreground">{t("assistant.role")}</p>
                </div>
              </div>
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl bg-surface p-4">
                  <p className="text-sm text-muted-foreground">{t("assistant.prompt")}</p>
                </div>
                <div className="rounded-2xl border border-primary/15 bg-primary/5 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <Wand2 className="size-4 text-primary" />
                    <span className="text-xs font-semibold text-primary">
                      {t("assistant.responseLabel")}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground">
                    {t("assistant.response")}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
