"use client";

import { Star } from "lucide-react";
import { cn } from "@/shared/lib/utils";

type StarRatingProps = {
  value: number;
  max?: number;
  size?: "sm" | "md";
  showValue?: boolean;
  className?: string;
};

export function StarRating({
  value,
  max = 5,
  size = "sm",
  showValue = false,
  className,
}: StarRatingProps) {
  const iconSize = size === "sm" ? "size-3.5" : "size-4";

  return (
    <div
      className={cn("inline-flex items-center gap-1", className)}
      aria-label={`${value} out of ${max} stars`}
    >
      {Array.from({ length: max }).map((_, index) => {
        const filled = value >= index + 1;
        const partial = !filled && value > index && value < index + 1;
        return (
          <Star
            key={index}
            className={cn(
              iconSize,
              filled || partial
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-[var(--theme-border)]",
            )}
            aria-hidden
          />
        );
      })}
      {showValue ? (
        <span className="ms-1 text-xs font-medium text-[var(--theme-muted-text)]">
          {value.toFixed(1)}
        </span>
      ) : null}
    </div>
  );
}
