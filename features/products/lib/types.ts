import type { Database, Json } from "@/infrastructure/supabase/database.types";
import type { ProductOrganization } from "@/features/products/lib/catalog/types";
import type {
  LandingPageSection,
  LandingPageTemplate,
} from "@/features/products/lib/landing-page/constants";

export type ProductStatus = Database["public"]["Enums"]["product_status"];
export type ProductMediaType = Database["public"]["Enums"]["product_media_type"];

export type ProductRow = Database["public"]["Tables"]["products"]["Row"];
export type ProductInsert = Database["public"]["Tables"]["products"]["Insert"];
export type ProductUpdate = Database["public"]["Tables"]["products"]["Update"];

export type ProductImage = {
  id: string;
  url: string;
  alt?: string;
  position: number;
  /** Future-ready: image | video | image_360 */
  mediaType?: ProductMediaType;
  /** Supabase storage path for cleanup on delete */
  storagePath?: string;
};

export type VariantOptionName = "size" | "color" | "material";

export type VariantOption = {
  id: string;
  name: VariantOptionName;
  values: string[];
};

export type VariantCombination = {
  id: string;
  sku: string;
  barcode?: string;
  price_amount: number | null;
  compare_at_price_amount: number | null;
  inventory_quantity: number;
  options: Record<string, string>;
};

export type ProductVariants = {
  options: VariantOption[];
  combinations: VariantCombination[];
};

/** Extensible metadata reserved for future AI features. */
export type ProductAiMetadata = {
  descriptionGeneratedAt?: string;
  seoGeneratedAt?: string;
  imageEnhancedAt?: string;
  translatedLocales?: string[];
};

export type ProductMetadata = {
  ai?: ProductAiMetadata;
  landingPage?: ProductLandingPage;
  shipping?: ProductDimensions;
  [key: string]: Json | undefined;
};

export type ProductDimensions = {
  weightGrams: number | null;
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
};

export type ProductLandingPage = {
  enabled: boolean;
  template: LandingPageTemplate;
  primaryColor: string;
  ctaLabel: string;
  sections: LandingPageSection[];
  faqEnabled: boolean;
  reviewsEnabled: boolean;
};

export type ProductFormValues = {
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  brand: string;
  tags: string[];
  /** Prepared for normalized vendor, brand, type, and collection entities */
  organization: ProductOrganization;
  images: ProductImage[];
  coverImageUrl: string | null;
  priceAmount: number;
  compareAtPriceAmount: number | null;
  costPriceAmount: number | null;
  trackInventory: boolean;
  sku: string;
  barcode: string;
  inventoryQuantity: number;
  lowStockThreshold: number;
  variants: ProductVariants;
  seoTitle: string;
  seoDescription: string;
  slug: string;
  status: ProductStatus;
  publishedAt: string | null;
  dimensions: ProductDimensions;
  landingPage: ProductLandingPage;
};

export type ProductListItem = {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  category: string | null;
  brand: string | null;
  cover_image_url: string | null;
  price_amount: number;
  inventory_quantity: number;
  track_inventory: boolean;
  low_stock_threshold: number;
  status: ProductStatus;
  created_at: string;
  updated_at: string;
};

export type ProductSortField =
  | "created_at"
  | "name"
  | "price_amount"
  | "inventory_quantity"
  | "status";

export type ProductSortDirection = "asc" | "desc";

export type ProductListFilters = {
  search?: string;
  status?: ProductStatus | "all";
  category?: string | "all";
  stock?: "all" | "in_stock" | "low_stock" | "out_of_stock";
  sortBy?: ProductSortField;
  sortDir?: ProductSortDirection;
  page?: number;
  pageSize?: number;
};

export type ProductListResult = {
  items: ProductListItem[];
  total: number;
  page: number;
  pageSize: number;
  categories: string[];
};

export type ProductActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

export type EditorSection =
  | "basic"
  | "images"
  | "pricing"
  | "inventory"
  | "variants"
  | "seo"
  | "publishing";

export type ViewMode = "table" | "grid";
