import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import {
  DEFAULT_ROBOTS_TXT,
  DEFAULT_SITEMAP_CONFIG,
  DEFAULT_STRUCTURED_DATA,
} from "@/features/seo/lib/constants";
import { analyzeSeoHealth } from "@/features/seo/lib/analyzer";
import { auditImages } from "@/features/seo/lib/scanner/image-audit";
import { scanBrokenLinks } from "@/features/seo/lib/scanner/broken-links";
import type {
  GlobalSeoFormValues,
  PageSeoItem,
  RobotsRule,
  SeoDashboardData,
  SitemapConfig,
  StoreSeoInput,
  StructuredDataConfig,
} from "@/features/seo/lib/types";

type Client = SupabaseClient<Database>;

function parseJsonArray<T>(value: unknown, fallback: T[]): T[] {
  if (Array.isArray(value)) return value as T[];
  return fallback;
}

function parseJsonObject<T extends Record<string, unknown>>(
  value: unknown,
  fallback: T,
): T {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return { ...fallback, ...(value as T) };
  }
  return fallback;
}

import {
  buildStoreBaseUrl,
  keywordsFromString,
  keywordsToString,
} from "@/features/seo/lib/helpers";

export function mapGlobalSeoForm(
  store: StoreSeoInput,
  settings: Database["public"]["Tables"]["store_settings"]["Row"] | null,
  seo: Database["public"]["Tables"]["store_seo"]["Row"] | null,
): GlobalSeoFormValues {
  const sitemapConfig = parseJsonObject<SitemapConfig>(
    seo?.sitemap_config,
    DEFAULT_SITEMAP_CONFIG,
  );
  const structuredData = parseJsonObject<StructuredDataConfig>(
    seo?.structured_data,
    DEFAULT_STRUCTURED_DATA,
  );
  const robotsRules = parseJsonArray<RobotsRule>(seo?.robots_rules, []);

  const sitemapUrl = buildStoreBaseUrl(store.slug, seo?.canonical_domain);
  const defaultRobots = DEFAULT_ROBOTS_TXT.replace(
    "{sitemap_url}",
    `${sitemapUrl}/sitemap.xml`,
  );

  return {
    storeTitle: settings?.meta_title ?? store.name ?? "",
    storeDescription: settings?.meta_description ?? store.description ?? "",
    defaultKeywords: keywordsToString(seo?.default_keywords),
    canonicalDomain: seo?.canonical_domain ?? "",
    defaultOgImageUrl: settings?.default_social_image_url ?? "",
    brandName: seo?.brand_name ?? settings?.company_name ?? store.name ?? "",
    faviconUrl: settings?.favicon_url ?? "",
    language: settings?.language ?? "ar",
    robotsTxt: seo?.robots_txt ?? defaultRobots,
    robotsRules,
    sitemapConfig,
    structuredData,
    searchConsoleVerificationToken: seo?.search_console_verification_token ?? "",
    twitterSite: seo?.twitter_site ?? "",
    defaultTwitterCard: seo?.default_twitter_card ?? "summary_large_image",
  };
}

export async function getSeoDashboardData(
  supabase: Client,
  storeId: string,
): Promise<SeoDashboardData | null> {
  const { data: store, error: storeError } = await supabase
    .from("stores")
    .select("*")
    .eq("id", storeId)
    .maybeSingle();

  if (storeError || !store) return null;

  const [
    settingsResult,
    seoResult,
    productsResult,
    collectionsResult,
    pageSeoResult,
    redirectsResult,
    historyResult,
    brokenLinksResult,
    mediaResult,
  ] = await Promise.all([
    supabase.from("store_settings").select("*").eq("store_id", storeId).maybeSingle(),
    supabase.from("store_seo").select("*").eq("store_id", storeId).maybeSingle(),
    supabase
      .from("products")
      .select("id, name, slug, seo_title, seo_description, status, category, images")
      .eq("store_id", storeId),
    supabase.from("collections").select("id, name, slug").eq("store_id", storeId),
    supabase.from("page_seo_entries").select("*").eq("store_id", storeId),
    supabase
      .from("url_redirects")
      .select("*")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false }),
    supabase
      .from("url_redirect_history")
      .select("*")
      .eq("store_id", storeId)
      .order("changed_at", { ascending: false })
      .limit(50),
    supabase
      .from("seo_broken_links")
      .select("*")
      .eq("store_id", storeId)
      .eq("is_resolved", false)
      .order("scanned_at", { ascending: false }),
    supabase
      .from("product_media")
      .select("id, product_id, url, alt, metadata, products!inner(id, name, store_id)")
      .eq("products.store_id", storeId),
  ]);

  const settings = settingsResult.data;
  const seo = seoResult.data;
  const products = productsResult.data ?? [];
  const collections = collectionsResult.data ?? [];
  const pageSeoEntries = pageSeoResult.data ?? [];
  const redirects = redirectsResult.data ?? [];
  const redirectHistory = historyResult.data ?? [];
  const brokenLinks = brokenLinksResult.data ?? [];
  const media = mediaResult.data ?? [];

  const globalSettings = mapGlobalSeoForm(store, settings, seo);

  const productPages: PageSeoItem[] = products.map((p) => ({
    id: p.id,
    pageType: "landing" as const,
    entityId: p.id,
    slug: p.slug,
    title: p.name,
    seoTitle: p.seo_title,
    seoDescription: p.seo_description,
    keywords: [],
    canonicalUrl: null,
    ogTitle: null,
    ogDescription: null,
    ogImageUrl: null,
    twitterTitle: null,
    twitterDescription: null,
    twitterImageUrl: null,
    robots: null,
    status: p.status,
    editHref: `/dashboard/products/${p.id}`,
  }));

  const collectionPages: PageSeoItem[] = collections.map((c) => {
    const existing = pageSeoEntries.find(
      (e) => e.page_type === "collection" && e.entity_id === c.id,
    );
    return {
      id: existing?.id ?? c.id,
      pageType: "collection" as const,
      entityId: c.id,
      slug: c.slug,
      title: c.name,
      seoTitle: existing?.seo_title ?? null,
      seoDescription: existing?.seo_description ?? null,
      keywords: existing?.keywords ?? [],
      canonicalUrl: existing?.canonical_url ?? null,
      ogTitle: existing?.og_title ?? null,
      ogDescription: existing?.og_description ?? null,
      ogImageUrl: existing?.og_image_url ?? null,
      twitterTitle: existing?.twitter_title ?? null,
      twitterDescription: existing?.twitter_description ?? null,
      twitterImageUrl: existing?.twitter_image_url ?? null,
      robots: existing?.robots ?? null,
      status: "published",
    };
  });

  const categorySet = new Set<string>();
  for (const p of products) {
    if (p.category?.trim()) categorySet.add(p.category.trim());
  }

  const categoryPages: PageSeoItem[] = [...categorySet].map((cat) => {
    const slug = cat.toLowerCase().replace(/\s+/g, "-");
    const existing = pageSeoEntries.find(
      (e) => e.page_type === "category" && e.slug === slug,
    );
    return {
      id: existing?.id ?? slug,
      pageType: "category" as const,
      entityId: null,
      slug,
      title: cat,
      seoTitle: existing?.seo_title ?? null,
      seoDescription: existing?.seo_description ?? null,
      keywords: existing?.keywords ?? [],
      canonicalUrl: existing?.canonical_url ?? null,
      ogTitle: existing?.og_title ?? null,
      ogDescription: existing?.og_description ?? null,
      ogImageUrl: existing?.og_image_url ?? null,
      twitterTitle: existing?.twitter_title ?? null,
      twitterDescription: existing?.twitter_description ?? null,
      twitterImageUrl: existing?.twitter_image_url ?? null,
      robots: existing?.robots ?? null,
      status: existing?.status ?? "published",
    };
  });

  const customPages: PageSeoItem[] = pageSeoEntries
    .filter((e) => e.page_type === "page" || e.page_type === "blog")
    .map((e) => ({
      id: e.id,
      pageType: e.page_type as PageSeoItem["pageType"],
      entityId: e.entity_id,
      slug: e.slug,
      title: e.title,
      seoTitle: e.seo_title,
      seoDescription: e.seo_description,
      keywords: e.keywords,
      canonicalUrl: e.canonical_url,
      ogTitle: e.og_title,
      ogDescription: e.og_description,
      ogImageUrl: e.og_image_url,
      twitterTitle: e.twitter_title,
      twitterDescription: e.twitter_description,
      twitterImageUrl: e.twitter_image_url,
      robots: e.robots,
      status: e.status,
    }));

  const pages = [...productPages, ...collectionPages, ...categoryPages, ...customPages];

  const imageAudit = auditImages(
    media.map((m) => ({
      id: m.id,
      productId: m.product_id ?? "",
      productName:
        (m.products as { name?: string } | null)?.name ?? "Product",
      imageUrl: m.url,
      altText: m.alt,
      title: null,
      metadata: m.metadata,
    })),
  );

  const scannedBrokenLinks = await scanBrokenLinks(
    supabase,
    storeId,
    store.slug,
    products,
    redirects,
  );

  const allBrokenLinks =
    brokenLinks.length > 0 ? brokenLinks : scannedBrokenLinks;

  const analyzer = analyzeSeoHealth({
    globalSettings,
    pages,
    brokenLinks: allBrokenLinks,
    redirects,
    imageAudit,
    storeSlug: store.slug,
  });

  return {
    storeId: store.id,
    storeSlug: store.slug,
    storeName: store.name,
    globalSettings,
    overview: analyzer.overview,
    analyzer: analyzer.analyzer,
    contentCheck: analyzer.contentCheck,
    pages,
    redirects,
    redirectHistory,
    brokenLinks: allBrokenLinks,
    imageAudit,
  };
}

export { keywordsFromString, keywordsToString, buildStoreBaseUrl };
