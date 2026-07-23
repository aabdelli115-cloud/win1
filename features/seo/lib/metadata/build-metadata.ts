import type { Metadata } from "next";
import { buildStoreBaseUrl } from "@/features/seo/lib/helpers";
import type { GlobalSeoFormValues } from "@/features/seo/lib/types";

export type ProductMetadataInput = {
  storeSlug: string;
  storeName: string;
  productName: string;
  productSlug: string;
  description?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  imageUrl?: string | null;
  canonicalDomain?: string | null;
  globalSettings?: Partial<GlobalSeoFormValues>;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImageUrl?: string | null;
  robots?: string | null;
  price?: number;
  currency?: string;
};

export function buildProductMetadata(input: ProductMetadataInput): Metadata {
  const baseUrl = buildStoreBaseUrl(input.storeSlug, input.canonicalDomain);
  const pageUrl = `${baseUrl}/products/${input.productSlug}`;

  const title =
    input.seoTitle ??
    input.ogTitle ??
    `${input.productName} | ${input.storeName}`;
  const description =
    input.seoDescription ??
    input.ogDescription ??
    input.description ??
    input.globalSettings?.storeDescription ??
    "";

  const ogImage =
    input.ogImageUrl ??
    input.imageUrl ??
    input.globalSettings?.defaultOgImageUrl ??
    undefined;

  const twitterCard =
    (input.globalSettings?.defaultTwitterCard as
      | "summary"
      | "summary_large_image"
      | "app"
      | "player"
      | undefined) ?? "summary_large_image";

  const robotsDirective = parseRobots(input.robots);

  return {
    title,
    description: description.slice(0, 320),
    alternates: {
      canonical: input.globalSettings?.canonicalDomain
        ? pageUrl
        : pageUrl,
    },
    robots: robotsDirective,
    openGraph: {
      type: "website",
      url: pageUrl,
      title: input.ogTitle ?? title,
      description: (input.ogDescription ?? description).slice(0, 320),
      siteName: input.storeName,
      ...(ogImage ? { images: [{ url: ogImage, width: 1200, height: 630 }] } : {}),
    },
    twitter: {
      card: twitterCard,
      title: input.ogTitle ?? title,
      description: (input.ogDescription ?? description).slice(0, 320),
      ...(ogImage ? { images: [ogImage] } : {}),
      ...(input.globalSettings?.twitterSite
        ? { site: input.globalSettings.twitterSite }
        : {}),
    },
  };
}

export function buildStoreMetadata(input: {
  storeSlug: string;
  storeName: string;
  description?: string | null;
  globalSettings: GlobalSeoFormValues;
}): Metadata {
  const baseUrl = buildStoreBaseUrl(
    input.storeSlug,
    input.globalSettings.canonicalDomain,
  );

  const title = input.globalSettings.storeTitle || input.storeName;
  const description =
    input.globalSettings.storeDescription || input.description || "";

  return {
    title,
    description: description.slice(0, 320),
    alternates: { canonical: baseUrl },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      url: baseUrl,
      title,
      description: description.slice(0, 320),
      siteName: input.globalSettings.brandName || input.storeName,
      ...(input.globalSettings.defaultOgImageUrl
        ? {
            images: [
              {
                url: input.globalSettings.defaultOgImageUrl,
                width: 1200,
                height: 630,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: input.globalSettings.defaultTwitterCard as
        | "summary"
        | "summary_large_image",
      title,
      description: description.slice(0, 320),
      ...(input.globalSettings.defaultOgImageUrl
        ? { images: [input.globalSettings.defaultOgImageUrl] }
        : {}),
      ...(input.globalSettings.twitterSite
        ? { site: input.globalSettings.twitterSite }
        : {}),
    },
    icons: input.globalSettings.faviconUrl
      ? { icon: input.globalSettings.faviconUrl }
      : undefined,
    verification: input.globalSettings.searchConsoleVerificationToken
      ? {
          google: input.globalSettings.searchConsoleVerificationToken,
        }
      : undefined,
  };
}

function parseRobots(robots?: string | null): Metadata["robots"] {
  if (!robots?.trim()) {
    return { index: true, follow: true };
  }

  const lower = robots.toLowerCase();
  return {
    index: !lower.includes("noindex"),
    follow: !lower.includes("nofollow"),
  };
}
