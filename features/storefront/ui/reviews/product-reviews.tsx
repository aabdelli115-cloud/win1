"use client";

import { useTranslations } from "next-intl";
import type { ProductReview } from "@/features/storefront/lib/types";
import { StarRating } from "@/features/storefront/ui/reviews/star-rating";
import { ReviewSummary } from "@/features/storefront/ui/reviews/review-summary";
import { summarizeReviews } from "@/features/storefront/lib/reviews";

type ProductReviewsProps = {
  reviews: ProductReview[];
};

export function ProductReviews({ reviews }: ProductReviewsProps) {
  const t = useTranslations("storefront");
  const summary = summarizeReviews(reviews);

  if (reviews.length === 0) return null;

  return (
    <section className="space-y-6" aria-labelledby="product-reviews-heading">
      <h2 id="product-reviews-heading" className="text-xl font-bold sm:text-2xl">
        {t("reviews.title")}
      </h2>

      <ReviewSummary summary={summary} />

      <ul className="space-y-4">
        {reviews.map((review) => (
          <li key={review.id} className="storefront-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold">{review.author}</p>
                {review.verified ? (
                  <p className="text-xs text-[var(--theme-success)]">{t("reviews.verified")}</p>
                ) : null}
              </div>
              <StarRating value={review.rating} />
            </div>
            {review.title ? (
              <p className="mt-3 font-medium">{review.title}</p>
            ) : null}
            <p className="mt-2 text-sm leading-relaxed text-[var(--theme-muted-text)]">
              {review.body}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
