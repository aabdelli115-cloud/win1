import { z } from "zod";
import {
  DESCRIPTION_MAX_LENGTH,
  DESCRIPTION_MIN_LENGTH,
  TITLE_MAX_LENGTH,
  TITLE_MIN_LENGTH,
  TWITTER_CARD_TYPES,
} from "@/features/seo/lib/constants";

const robotsRuleSchema = z.object({
  userAgent: z.string().min(1),
  allow: z.array(z.string()),
  disallow: z.array(z.string()),
});

const sitemapConfigSchema = z.object({
  includeProducts: z.boolean(),
  includeCollections: z.boolean(),
  includeCategories: z.boolean(),
  includePages: z.boolean(),
  includeImages: z.boolean(),
  includeBlog: z.boolean(),
  changefreq: z.enum([
    "always",
    "hourly",
    "daily",
    "weekly",
    "monthly",
    "yearly",
    "never",
  ]),
  priority: z.number().min(0).max(1),
});

const structuredDataSchema = z.object({
  organization: z.boolean(),
  website: z.boolean(),
  product: z.boolean(),
  article: z.boolean(),
  breadcrumb: z.boolean(),
  faq: z.boolean(),
  review: z.boolean(),
  localBusiness: z.boolean(),
});

export const globalSeoSchema = z.object({
  storeTitle: z.string().max(70),
  storeDescription: z.string().max(320),
  defaultKeywords: z.string().max(500),
  canonicalDomain: z
    .string()
    .max(255)
    .refine(
      (v) => v === "" || /^https?:\/\/.+/.test(v) || /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(v),
      "invalid_domain",
    ),
  defaultOgImageUrl: z.string().max(2048),
  brandName: z.string().max(120),
  faviconUrl: z.string().max(2048),
  language: z.enum(["ar", "fr", "en"]),
  robotsTxt: z.string().max(10000),
  robotsRules: z.array(robotsRuleSchema),
  sitemapConfig: sitemapConfigSchema,
  structuredData: structuredDataSchema,
  searchConsoleVerificationToken: z.string().max(255),
  twitterSite: z.string().max(50),
  defaultTwitterCard: z.enum(TWITTER_CARD_TYPES),
});

export const redirectSchema = z.object({
  fromPath: z
    .string()
    .min(1)
    .max(500)
    .refine((v) => v.startsWith("/"), "must_start_with_slash"),
  toPath: z
    .string()
    .min(1)
    .max(500)
    .refine(
      (v) => v.startsWith("/") || v.startsWith("http"),
      "invalid_target",
    ),
  statusCode: z.union([z.literal(301), z.literal(302)]),
  isActive: z.boolean(),
});

export const pageSeoSchema = z.object({
  seoTitle: z.string().max(TITLE_MAX_LENGTH + 20),
  seoDescription: z.string().max(DESCRIPTION_MAX_LENGTH + 40),
  keywords: z.string().max(500),
  canonicalUrl: z.string().max(2048),
  ogTitle: z.string().max(100),
  ogDescription: z.string().max(320),
  ogImageUrl: z.string().max(2048),
  twitterTitle: z.string().max(100),
  twitterDescription: z.string().max(320),
  twitterImageUrl: z.string().max(2048),
  robots: z.string().max(100),
});

export function validateTitleLength(title: string): boolean {
  const len = title.trim().length;
  return len >= TITLE_MIN_LENGTH && len <= TITLE_MAX_LENGTH;
}

export function validateDescriptionLength(description: string): boolean {
  const len = description.trim().length;
  return len >= DESCRIPTION_MIN_LENGTH && len <= DESCRIPTION_MAX_LENGTH;
}

export function parseGlobalSeoForm(raw: unknown) {
  return globalSeoSchema.safeParse(raw);
}

export function parseRedirectForm(raw: unknown) {
  return redirectSchema.safeParse(raw);
}

export function parsePageSeoForm(raw: unknown) {
  return pageSeoSchema.safeParse(raw);
}
