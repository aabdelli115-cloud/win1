import type { SitemapConfig, StructuredDataConfig } from "@/features/seo/lib/types";

export const AUTOSAVE_DEBOUNCE_MS = 800;

export const TITLE_MIN_LENGTH = 30;
export const TITLE_MAX_LENGTH = 60;
export const DESCRIPTION_MIN_LENGTH = 120;
export const DESCRIPTION_MAX_LENGTH = 160;
export const KEYWORD_DENSITY_MIN = 0.5;
export const KEYWORD_DENSITY_MAX = 2.5;

export const TWITTER_CARD_TYPES = [
  "summary",
  "summary_large_image",
  "app",
  "player",
] as const;

export const PAGE_SEO_TYPES = [
  "collection",
  "category",
  "page",
  "blog",
  "landing",
] as const;

export const DEFAULT_SITEMAP_CONFIG: SitemapConfig = {
  includeProducts: true,
  includeCollections: true,
  includeCategories: true,
  includePages: true,
  includeImages: true,
  includeBlog: true,
  changefreq: "weekly",
  priority: 0.8,
};

export const DEFAULT_STRUCTURED_DATA: StructuredDataConfig = {
  organization: true,
  website: true,
  product: true,
  article: false,
  breadcrumb: true,
  faq: false,
  review: false,
  localBusiness: false,
};

export const DEFAULT_ROBOTS_TXT = `User-agent: *
Allow: /
Disallow: /dashboard/
Disallow: /admin/

Sitemap: {sitemap_url}`;

export const SEO_TABS = [
  "overview",
  "global",
  "pages",
  "social",
  "structured",
  "sitemap",
  "robots",
  "redirects",
  "brokenLinks",
  "images",
  "analyzer",
  "content",
  "searchConsole",
] as const;

export type SeoTab = (typeof SEO_TABS)[number];
