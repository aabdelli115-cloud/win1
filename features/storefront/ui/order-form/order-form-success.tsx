"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

type OrderFormSuccessProps = {
  onContinue: () => void;
};

export function OrderFormSuccess({ onContinue }: OrderFormSuccessProps) {
  const t = useTranslations("storefront");

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center px-6 py-10 text-center"
    >
      <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-success/10">
        <CheckCircle2 className="size-9 text-success" aria-hidden />
      </div>
      <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
        {t("success.title")}
      </h2>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {t("success.message")}
      </p>
      <Button
        type="button"
        size="lg"
        className="mt-8 min-w-[200px] rounded-2xl shadow-primary"
        onClick={onContinue}
      >
        {t("success.continue")}
      </Button>
    </motion.div>
  );
}
