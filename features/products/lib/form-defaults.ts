import { EMPTY_PRODUCT_ORGANIZATION } from "@/features/products/lib/catalog/types";
import {
  DEFAULT_LOW_STOCK_THRESHOLD,
  EMPTY_VARIANTS,
} from "@/features/products/lib/constants";
import {
  EMPTY_DIMENSIONS,
  EMPTY_LANDING_PAGE,
  parseProductMetadata,
  buildProductMetadata,
} from "@/features/products/lib/metadata";
import { parseProductImages, resolveCoverImage } from "@/features/products/lib/images";
import { parseVariants } from "@/features/products/lib/variants";
import { slugifyProductName } from "@/features/products/lib/slug";
import type { ProductFormValues, ProductRow } from "@/features/products/lib/types";

export function createEmptyProductForm(): ProductFormValues {
  return {
    name: "",
    shortDescription: "",
    description: "",
    category: "",
    brand: "",
    tags: [],
    organization: { ...EMPTY_PRODUCT_ORGANIZATION },
    images: [],
    coverImageUrl: null,
    priceAmount: 0,
    compareAtPriceAmount: null,
    costPriceAmount: null,
    trackInventory: true,
    sku: "",
    barcode: "",
    inventoryQuantity: 0,
    lowStockThreshold: DEFAULT_LOW_STOCK_THRESHOLD,
    variants: { options: [], combinations: [] },
    seoTitle: "",
    seoDescription: "",
    slug: "",
    status: "draft",
    publishedAt: null,
    dimensions: { ...EMPTY_DIMENSIONS },
    landingPage: { ...EMPTY_LANDING_PAGE },
  };
}

export function productRowToForm(row: ProductRow): ProductFormValues {
  const images = parseProductImages(row.images);
  const cover = resolveCoverImage(images, row.cover_image_url);
  const meta = parseProductMetadata(row.metadata);

  return {
    name: row.name,
    shortDescription: row.short_description ?? "",
    description: row.description ?? "",
    category: row.category ?? "",
    brand: row.brand ?? "",
    tags: row.tags ?? [],
    organization: meta.organization,
    images,
    coverImageUrl: cover,
    priceAmount: row.price_amount,
    compareAtPriceAmount: row.compare_at_price_amount,
    costPriceAmount: row.cost_price_amount,
    trackInventory: row.track_inventory,
    sku: row.sku ?? "",
    barcode: row.barcode ?? "",
    inventoryQuantity: row.inventory_quantity,
    lowStockThreshold: row.low_stock_threshold,
    variants: parseVariants(row.variants),
    seoTitle: row.seo_title ?? "",
    seoDescription: row.seo_description ?? "",
    slug: row.slug,
    status: row.status,
    publishedAt: row.published_at,
    dimensions: meta.dimensions,
    landingPage: meta.landingPage,
  };
}

export { buildProductMetadata, EMPTY_LANDING_PAGE, EMPTY_DIMENSIONS };

export function ensureSlug(values: ProductFormValues): string {
  const slug = values.slug.trim();
  if (slug) return slug;
  return slugifyProductName(values.name || "product");
}

export { EMPTY_VARIANTS };
