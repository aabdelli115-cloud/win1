"use client";

import { useTranslations } from "next-intl";
import type { ProductReviewSummary } from "@/features/storefront/lib/types";
import { StarRating } from "@/features/storefront/ui/reviews/star-rating";

type ReviewSummaryProps = {
  summary: ProductReviewSummary;
};

export function ReviewSummary({ summary }: ReviewSummaryProps) {
  const t = useTranslations("storefront");

  if (summary.totalReviews === 0) return null;

  return (
    <div className="storefront-card p-5">
      <div className="flex flex-wrap items-center gap-4">
        <div className="text-center">
          <p className="text-4xl font-bold">{summary.averageRating.toFixed(1)}</p>
          <StarRating value={summary.averageRating} size="md" className="mt-2 justify-center" />
          <p className="mt-2 text-xs text-[var(--theme-muted-text)]">
            {t("reviews.count", { count: summary.totalReviews })}
          </p>
        </div>

        <div className="min-w-[180px] flex-1 space-y-2">
          {([5, 4, 3, 2, 1] as const).map((stars) => {
            const count = summary.distribution[stars];
            const pct = summary.totalReviews
              ? Math.round((count / summary.totalReviews) * 100)
              : 0;
            return (
              <div key={stars} className="flex items-center gap-2 text-xs">
                <span className="w-8">{stars}★</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--theme-surface)]">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 text-end text-[var(--theme-muted-text)]">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
