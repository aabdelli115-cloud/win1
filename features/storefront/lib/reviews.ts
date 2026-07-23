import type { ProductReview, ProductReviewSummary } from "@/features/storefront/lib/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function parseReviewItem(raw: unknown, index: number): ProductReview | null {
  if (!isRecord(raw)) return null;
  const rating = typeof raw.rating === "number" ? raw.rating : Number(raw.rating);
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) return null;

  const author = typeof raw.author === "string" ? raw.author.trim() : "";
  const body = typeof raw.body === "string" ? raw.body.trim() : typeof raw.comment === "string" ? raw.comment.trim() : "";
  if (!author || !body) return null;

  return {
    id: typeof raw.id === "string" ? raw.id : `review-${index}`,
    author,
    rating: Math.round(rating),
    title: typeof raw.title === "string" ? raw.title : "",
    body,
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : typeof raw.date === "string" ? raw.date : "",
    verified: raw.verified === true,
  };
}

export function parseProductReviews(metadata: unknown): ProductReview[] {
  if (!isRecord(metadata)) return [];

  const reviewsRoot = metadata.reviews;
  if (!isRecord(reviewsRoot) && !Array.isArray(reviewsRoot)) return [];

  const items = Array.isArray(reviewsRoot)
    ? reviewsRoot
    : Array.isArray(reviewsRoot.items)
      ? reviewsRoot.items
      : [];

  return items
    .map((item, index) => parseReviewItem(item, index))
    .filter((item): item is ProductReview => item !== null)
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
}

export function summarizeReviews(reviews: ProductReview[]): ProductReviewSummary {
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as ProductReviewSummary["distribution"];

  if (reviews.length === 0) {
    return { averageRating: 0, totalReviews: 0, distribution };
  }

  let sum = 0;
  for (const review of reviews) {
    const bucket = Math.min(5, Math.max(1, review.rating)) as keyof typeof distribution;
    distribution[bucket] += 1;
    sum += review.rating;
  }

  return {
    averageRating: Math.round((sum / reviews.length) * 10) / 10,
    totalReviews: reviews.length,
    distribution,
  };
}
