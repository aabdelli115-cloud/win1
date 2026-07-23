import type {
  CatalogFilters,
  CatalogSort,
  StorefrontProductCard,
} from "@/features/storefront/lib/types";

export const CATALOG_PAGE_SIZE = 12;

export function filterProducts(
  products: StorefrontProductCard[],
  filters: CatalogFilters,
): StorefrontProductCard[] {
  return products.filter((product) => {
    if (filters.query?.trim()) {
      const q = filters.query.trim().toLowerCase();
      const haystack = [product.name, product.category, product.brand, product.shortDescription]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (filters.category && product.category?.toLowerCase() !== filters.category.toLowerCase()) {
      return false;
    }

    if (filters.minPrice !== undefined && product.priceAmount < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && product.priceAmount > filters.maxPrice) return false;

    if (filters.inStockOnly && product.soldOut) return false;

    if (filters.onSaleOnly) {
      const onSale =
        product.compareAtPrice != null && product.compareAtPrice > product.priceAmount;
      if (!onSale) return false;
    }

    return true;
  });
}

export function sortProducts(
  products: StorefrontProductCard[],
  sort: CatalogSort,
): StorefrontProductCard[] {
  const copy = [...products];

  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.priceAmount - b.priceAmount);
    case "price-desc":
      return copy.sort((a, b) => b.priceAmount - a.priceAmount);
    case "name-asc":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case "newest":
      return copy.sort((a, b) =>
        (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
      );
    case "featured":
    default:
      return copy;
  }
}

export function paginateProducts<T>(items: T[], page: number, pageSize = CATALOG_PAGE_SIZE) {
  const safePage = Math.max(1, page);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: safePage,
    pageSize,
    total: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / pageSize)),
    hasMore: start + pageSize < items.length,
  };
}

export function extractCategories(products: StorefrontProductCard[]): string[] {
  const set = new Set<string>();
  for (const product of products) {
    if (product.category?.trim()) set.add(product.category.trim());
  }
  return [...set].sort((a, b) => a.localeCompare(b));
}

export function toProductCard(
  product: {
    id: string;
    name: string;
    slug: string;
    price_amount: number;
    compare_at_price_amount: number | null;
    cover_image_url: string | null;
    images: unknown;
    category?: string | null;
    brand?: string | null;
    short_description?: string | null;
    created_at?: string;
    track_inventory: boolean;
    inventory_quantity: number;
  },
  coverImageUrl: string | null,
  extras?: { averageRating?: number; reviewCount?: number },
): StorefrontProductCard {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    priceAmount: product.price_amount,
    compareAtPrice: product.compare_at_price_amount,
    coverImageUrl,
    soldOut: product.track_inventory && product.inventory_quantity <= 0,
    category: product.category,
    brand: product.brand,
    shortDescription: product.short_description,
    createdAt: product.created_at,
    averageRating: extras?.averageRating,
    reviewCount: extras?.reviewCount,
  };
}
