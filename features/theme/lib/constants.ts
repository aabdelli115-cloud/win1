export const AUTOSAVE_DEBOUNCE_MS = 800;

export const MAX_CUSTOM_CSS_LENGTH = 50_000;
export const MAX_CUSTOM_JS_LENGTH = 10_000;

export const ACCEPTED_THEME_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
] as const;

export const ACCEPTED_THEME_FAVICON_TYPES = [
  "image/png",
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "image/webp",
] as const;

export const MAX_THEME_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export const THEME_ASSET_KINDS = [
  "logo",
  "favicon",
  "store-icon",
  "loading-logo",
] as const;

export type ThemeAssetKind = (typeof THEME_ASSET_KINDS)[number];

export const GOOGLE_FONTS = [
  { family: "Inter", category: "sans-serif" },
  { family: "Roboto", category: "sans-serif" },
  { family: "Open Sans", category: "sans-serif" },
  { family: "Lato", category: "sans-serif" },
  { family: "Montserrat", category: "sans-serif" },
  { family: "Poppins", category: "sans-serif" },
  { family: "Nunito", category: "sans-serif" },
  { family: "Raleway", category: "sans-serif" },
  { family: "Playfair Display", category: "serif" },
  { family: "Merriweather", category: "serif" },
  { family: "Lora", category: "serif" },
  { family: "Cairo", category: "sans-serif" },
  { family: "Tajawal", category: "sans-serif" },
  { family: "Noto Sans Arabic", category: "sans-serif" },
  { family: "IBM Plex Sans Arabic", category: "sans-serif" },
] as const;

export const VIEWPORT_WIDTHS: Record<"desktop" | "tablet" | "mobile", number> = {
  desktop: 1280,
  tablet: 768,
  mobile: 375,
};

import type { ViewportMode } from "./types";

export function viewportWidth(mode: ViewportMode): number {
  return VIEWPORT_WIDTHS[mode];
}

export const PREVIEW_SAMPLE_PRODUCTS = [
  {
    id: "sample-1",
    name: "Premium Cotton T-Shirt",
    price: 4500,
    compareAt: 5900,
    rating: 4.5,
    inStock: true,
    badge: "sale" as const,
  },
  {
    id: "sample-2",
    name: "Wireless Earbuds Pro",
    price: 12900,
    compareAt: null,
    rating: 4.8,
    inStock: true,
    badge: null,
  },
  {
    id: "sample-3",
    name: "Leather Crossbody Bag",
    price: 8900,
    compareAt: 11200,
    rating: 4.2,
    inStock: false,
    badge: "discount" as const,
  },
  {
    id: "sample-4",
    name: "Organic Face Serum",
    price: 3200,
    compareAt: null,
    rating: 4.9,
    inStock: true,
    badge: null,
  },
] as const;
