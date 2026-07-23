import { buildStoreBaseUrl } from "@/features/seo/lib/helpers";
import type { SitemapConfig } from "@/features/seo/lib/types";

export type SitemapEntry = {
  loc: string;
  lastmod?: string;
  changefreq?: string;
  priority?: number;
  images?: string[];
};

type GenerateSitemapInput = {
  storeSlug: string;
  canonicalDomain?: string | null;
  config: SitemapConfig;
  products: Array<{
    slug: string;
    updated_at?: string;
    images?: unknown;
  }>;
  collections: Array<{ slug: string; updated_at?: string }>;
  categories: string[];
  pages: Array<{ slug: string; updated_at?: string }>;
  blogPosts: Array<{ slug: string; updated_at?: string }>;
};

export function generateSitemapEntries(input: GenerateSitemapInput): SitemapEntry[] {
  const baseUrl = buildStoreBaseUrl(input.storeSlug, input.canonicalDomain);
  const entries: SitemapEntry[] = [];
  const now = new Date().toISOString().split("T")[0];

  entries.push({
    loc: baseUrl,
    lastmod: now,
    changefreq: input.config.changefreq,
    priority: 1,
  });

  if (input.config.includeProducts) {
    for (const product of input.products) {
      const images = input.config.includeImages
        ? extractImageUrls(product.images)
        : undefined;

      entries.push({
        loc: `${baseUrl}/products/${product.slug}`,
        lastmod: product.updated_at?.split("T")[0] ?? now,
        changefreq: input.config.changefreq,
        priority: input.config.priority,
        ...(images?.length ? { images } : {}),
      });
    }
  }

  if (input.config.includeCollections) {
    for (const collection of input.collections) {
      entries.push({
        loc: `${baseUrl}/collections/${collection.slug}`,
        lastmod: collection.updated_at?.split("T")[0] ?? now,
        changefreq: input.config.changefreq,
        priority: Math.max(0.5, input.config.priority - 0.1),
      });
    }
  }

  if (input.config.includeCategories) {
    for (const category of input.categories) {
      const slug = category.toLowerCase().replace(/\s+/g, "-");
      entries.push({
        loc: `${baseUrl}/categories/${slug}`,
        lastmod: now,
        changefreq: "monthly",
        priority: 0.6,
      });
    }
  }

  if (input.config.includePages) {
    for (const page of input.pages) {
      entries.push({
        loc: `${baseUrl}/pages/${page.slug}`,
        lastmod: page.updated_at?.split("T")[0] ?? now,
        changefreq: "monthly",
        priority: 0.5,
      });
    }
  }

  if (input.config.includeBlog) {
    for (const post of input.blogPosts) {
      entries.push({
        loc: `${baseUrl}/blog/${post.slug}`,
        lastmod: post.updated_at?.split("T")[0] ?? now,
        changefreq: "weekly",
        priority: 0.7,
      });
    }
  }

  return entries;
}

export function serializeSitemapXml(entries: SitemapEntry[]): string {
  const urlNodes = entries
    .map((entry) => {
      const imageNodes =
        entry.images
          ?.map(
            (img) =>
              `    <image:image>\n      <image:loc>${escapeXml(img)}</image:loc>\n    </image:image>`,
          )
          .join("\n") ?? "";

      return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>${entry.lastmod ? `\n    <lastmod>${entry.lastmod}</lastmod>` : ""}${entry.changefreq ? `\n    <changefreq>${entry.changefreq}</changefreq>` : ""}${entry.priority !== undefined ? `\n    <priority>${entry.priority.toFixed(1)}</priority>` : ""}${imageNodes ? `\n${imageNodes}` : ""}
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlNodes}
</urlset>`;
}

export function generateRobotsTxt(input: {
  storeSlug: string;
  canonicalDomain?: string | null;
  robotsTxt?: string | null;
  customRules?: Array<{ userAgent: string; allow: string[]; disallow: string[] }>;
}): string {
  const baseUrl = buildStoreBaseUrl(input.storeSlug, input.canonicalDomain);

  if (input.robotsTxt?.trim()) {
    return input.robotsTxt.replace("{sitemap_url}", `${baseUrl}/sitemap.xml`);
  }

  const lines: string[] = [];

  if (input.customRules?.length) {
    for (const rule of input.customRules) {
      lines.push(`User-agent: ${rule.userAgent}`);
      for (const allow of rule.allow) lines.push(`Allow: ${allow}`);
      for (const disallow of rule.disallow) lines.push(`Disallow: ${disallow}`);
      lines.push("");
    }
  } else {
    lines.push("User-agent: *");
    lines.push("Allow: /");
    lines.push("Disallow: /dashboard/");
    lines.push("Disallow: /admin/");
    lines.push("");
  }

  lines.push(`Sitemap: ${baseUrl}/sitemap.xml`);
  return lines.join("\n");
}

function extractImageUrls(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { url?: string } =>
        typeof item === "object" && item !== null,
    )
    .map((item) => item.url)
    .filter((url): url is string => Boolean(url?.trim()));
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
