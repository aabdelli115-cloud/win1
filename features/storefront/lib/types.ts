export type StorefrontProductCard = {
  id: string;
  name: string;
  slug: string;
  priceAmount: number;
  compareAtPrice: number | null;
  coverImageUrl: string | null;
  soldOut?: boolean;
  category?: string | null;
  brand?: string | null;
  shortDescription?: string | null;
  createdAt?: string;
  averageRating?: number;
  reviewCount?: number;
};

export type SearchResultItem =
  | { type: "product"; id: string; name: string; slug: string; imageUrl: string | null; priceAmount: number }
  | { type: "collection"; id: string; name: string; slug: string; imageUrl: string | null };

export type CatalogSort = "featured" | "newest" | "price-asc" | "price-desc" | "name-asc";

export type CatalogFilters = {
  query?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  onSaleOnly?: boolean;
  category?: string;
};

export type ProductReview = {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
  verified?: boolean;
};

export type ProductReviewSummary = {
  averageRating: number;
  totalReviews: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
};
