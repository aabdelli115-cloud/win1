import type { EditorSection, ProductStatus } from "@/features/products/lib/types";

export const PRODUCT_STATUSES = ["draft", "active", "archived"] as const satisfies readonly ProductStatus[];

export const PRODUCT_PAGE_SIZE_OPTIONS = [10, 25, 50] as const;
export const DEFAULT_PRODUCT_PAGE_SIZE = 10;

export const PRODUCT_CATEGORIES = [
  "fashion",
  "electronics",
  "beauty",
  "home",
  "food",
  "sports",
  "kids",
  "other",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const VARIANT_OPTION_NAMES = ["size", "color", "material"] as const;

export const DEFAULT_LOW_STOCK_THRESHOLD = 5;

export const MAX_PRODUCT_IMAGES = 12;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const PRODUCT_CURRENCY = "DZD";
export const PRODUCT_CURRENCY_LABEL = "د.ج";

export const EDITOR_SECTIONS: EditorSection[] = [
  "basic",
  "images",
  "pricing",
  "inventory",
  "variants",
  "seo",
  "publishing",
];

export const AUTOSAVE_DEBOUNCE_MS = 1200;

export const EMPTY_VARIANTS = {
  options: [],
  combinations: [],
} as const;
