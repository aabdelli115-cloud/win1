"use client";

import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/shared/lib/utils";

type QuantitySelectorProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
};

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
}: QuantitySelectorProps) {
  const t = useTranslations("storefront");

  function decrement() {
    onChange(Math.max(min, value - 1));
  }

  function increment() {
    onChange(Math.min(max, value + 1));
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-foreground">{t("form.quantity")}</p>
      <div className="inline-flex items-center gap-1 rounded-2xl border border-border/80 bg-white p-1 shadow-soft-md">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-10 rounded-xl"
          onClick={decrement}
          disabled={value <= min}
          aria-label={t("form.decreaseQuantity")}
        >
          <Minus className="size-4" />
        </Button>
        <span
          className={cn(
            "min-w-12 text-center text-lg font-semibold tabular-nums text-foreground",
          )}
        >
          {value}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-10 rounded-xl"
          onClick={increment}
          disabled={value >= max}
          aria-label={t("form.increaseQuantity")}
        >
          <Plus className="size-4" />
        </Button>
      </div>
    </div>
  );
}
