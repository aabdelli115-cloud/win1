"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/utils";
import {
  colorEmoji,
  isColorOption,
} from "@/features/storefront/lib/variant-display";
import type { VariantOption } from "@/features/products/lib/types";

type VariantPillsProps = {
  options: VariantOption[];
  selected: Record<string, string>;
  onSelect: (optionName: string, value: string) => void;
  error?: string;
};

export function VariantPills({
  options,
  selected,
  onSelect,
  error,
}: VariantPillsProps) {
  const t = useTranslations("storefront");

  if (options.length === 0) return null;

  return (
    <div className="space-y-5">
      {options.map((option) => (
        <div key={option.id} className="space-y-3">
          <p className="text-sm font-medium text-foreground">
            {t(`variants.${option.name}` as Parameters<typeof t>[0])}
          </p>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const isActive = selected[option.name] === value;
              const emoji = isColorOption(option.name)
                ? colorEmoji(value)
                : null;

              return (
                <motion.button
                  key={value}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onSelect(option.name, value)}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all",
                    isActive
                      ? "border-primary bg-primary/5 text-primary shadow-[0_0_0_1px_rgba(37,99,235,0.15)]"
                      : "border-border/80 bg-white text-foreground hover:border-primary/30 hover:bg-primary/[0.03]",
                  )}
                >
                  {emoji ? (
                    <span className="text-base leading-none" aria-hidden>
                      {emoji}
                    </span>
                  ) : null}
                  <span>{value}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      ))}
      {error ? (
        <p className="text-xs font-medium text-destructive">{error}</p>
      ) : null}
    </div>
  );
}
