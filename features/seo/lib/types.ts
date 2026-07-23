import type { Database } from "@/infrastructure/supabase/database.types";

export type StoreSeoRow = Database["public"]["Tables"]["store_seo"]["Row"];
export type PageSeoEntryRow = Database["public"]["Tables"]["page_seo_entries"]["Row"];
export type UrlRedirectRow = Database["public"]["Tables"]["url_redirects"]["Row"];
export type UrlRedirectHistoryRow =
  Database["public"]["Tables"]["url_redirect_history"]["Row"];
export type SeoBrokenLinkRow = Database["public"]["Tables"]["seo_broken_links"]["Row"];
export type StorePageRow = Database["public"]["Tables"]["store_pages"]["Row"];

export type PageSeoType = "collection" | "category" | "page" | "blog" | "landing";

export type StoreSeoInput = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
};

export type RobotsRule = {
  userAgent: string;
  allow: string[];
  disallow: string[];
};

export type SitemapConfig = {
  includeProducts: boolean;
  includeCollections: boolean;
  includeCategories: boolean;
  includePages: boolean;
  includeImages: boolean;
  includeBlog: boolean;
  changefreq: string;
  priority: number;
};

export type StructuredDataConfig = {
  organization: boolean;
  website: boolean;
  product: boolean;
  article: boolean;
  breadcrumb: boolean;
  faq: boolean;
  review: boolean;
  localBusiness: boolean;
};

export type SeoOverviewMetrics = {
  healthScore: number;
  indexedPages: number;
  missingMetaTags: number;
  brokenLinks: number;
  missingAltImages: number;
  redirectCount: number;
  pagesWithErrors: number;
  searchPerformance: {
    impressions: number;
    clicks: number;
    ctr: number;
    averagePosition: number;
  };
};

export type SeoAnalyzerResult = {
  seoScore: number;
  performanceScore: number;
  accessibilityScore: number;
  bestPracticesScore: number;
  recommendations: SeoRecommendation[];
  warnings: SeoRecommendation[];
  criticalIssues: SeoRecommendation[];
};

export type SeoRecommendation = {
  id: string;
  severity: "info" | "warning" | "critical";
  category: string;
  message: string;
  fix?: string;
};

export type ContentCheckResult = {
  titleLength: { value: number; optimal: boolean; message: string };
  descriptionLength: { value: number; optimal: boolean; message: string };
  keywordDensity: { value: number; optimal: boolean; message: string };
  headingStructure: { valid: boolean; message: string };
  duplicateTitles: string[];
  duplicateDescriptions: string[];
  missingH1: boolean;
  missingMeta: boolean;
};

export type PageSeoItem = {
  id: string;
  pageType: PageSeoType;
  entityId: string | null;
  slug: string;
  title: string;
  seoTitle: string | null;
  seoDescription: string | null;
  keywords: string[];
  canonicalUrl: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageUrl: string | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  twitterImageUrl: string | null;
  robots: string | null;
  status: string;
  editHref?: string;
};

export type GlobalSeoFormValues = {
  storeTitle: string;
  storeDescription: string;
  defaultKeywords: string;
  canonicalDomain: string;
  defaultOgImageUrl: string;
  brandName: string;
  faviconUrl: string;
  language: string;
  robotsTxt: string;
  robotsRules: RobotsRule[];
  sitemapConfig: SitemapConfig;
  structuredData: StructuredDataConfig;
  searchConsoleVerificationToken: string;
  twitterSite: string;
  defaultTwitterCard: string;
};

export type RedirectFormValues = {
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
  isActive: boolean;
};

export type SeoDashboardData = {
  storeId: string;
  storeSlug: string;
  storeName: string;
  globalSettings: GlobalSeoFormValues;
  overview: SeoOverviewMetrics;
  analyzer: SeoAnalyzerResult;
  contentCheck: ContentCheckResult;
  pages: PageSeoItem[];
  redirects: UrlRedirectRow[];
  redirectHistory: UrlRedirectHistoryRow[];
  brokenLinks: SeoBrokenLinkRow[];
  imageAudit: ImageSeoAuditItem[];
};

export type ImageSeoAuditItem = {
  id: string;
  productId: string;
  productName: string;
  imageUrl: string;
  altText: string | null;
  title: string | null;
  hasWebp: boolean;
  missingAlt: boolean;
};

export type SeoActionResult =
  | { success: true }
  | { success: false; error: string; fieldErrors?: Record<string, string> };

export type JsonLdSchema =
  | "Organization"
  | "WebSite"
  | "Product"
  | "Article"
  | "BreadcrumbList"
  | "FAQPage"
  | "Review"
  | "LocalBusiness";
