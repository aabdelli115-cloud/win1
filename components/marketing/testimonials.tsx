"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { fadeInUp, staggerContainer } from "@/shared/lib/motion";

const testimonialKeys = ["one", "two", "three"] as const;

export function Testimonials() {
  const t = useTranslations("landing.testimonials");

  return (
    <section className="winmax-section bg-surface">
      <div className="winmax-container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("title")}</h2>
          <p className="mt-4 text-lg text-muted-foreground">{t("description")}</p>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="mt-16 grid gap-6 lg:grid-cols-3"
        >
          {testimonialKeys.map((key, i) => (
            <motion.div key={key} variants={fadeInUp} custom={i}>
              <Card className="h-full border-border bg-white">
                <CardContent className="flex h-full flex-col p-6">
                  <Quote className="size-8 text-primary/30" aria-hidden />
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-foreground">
                    &ldquo;{t(`items.${key}.quote`)}&rdquo;
                  </p>
                  <div className="mt-6 flex items-center gap-3 border-t border-border pt-6">
                    <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                      {t(`items.${key}.initials`)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {t(`items.${key}.name`)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t(`items.${key}.role`)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
