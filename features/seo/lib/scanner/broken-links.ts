import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import { buildStoreBaseUrl } from "@/features/seo/lib/helpers";
import type { SeoBrokenLinkRow } from "@/features/seo/lib/types";

type Client = SupabaseClient<Database>;

type ProductRow = {
  id: string;
  slug: string;
  status: string;
  images: unknown;
};

type RedirectRow = {
  from_path: string;
  to_path: string;
  is_active: boolean;
};

export async function scanBrokenLinks(
  supabase: Client,
  storeId: string,
  storeSlug: string,
  products: ProductRow[],
  redirects: RedirectRow[],
): Promise<SeoBrokenLinkRow[]> {
  const baseUrl = buildStoreBaseUrl(storeSlug);
  const broken: SeoBrokenLinkRow[] = [];
  const now = new Date().toISOString();
  const activeRedirectFrom = new Set(
    redirects.filter((r) => r.is_active).map((r) => r.from_path),
  );

  for (const product of products) {
    if (product.status !== "active") continue;

    const productPath = `/products/${product.slug}`;
    const fullUrl = `${baseUrl}${productPath}`;

    if (activeRedirectFrom.has(productPath)) {
      broken.push({
        id: `scan-${product.id}`,
        store_id: storeId,
        url: fullUrl,
        link_type: "internal",
        status_code: 301,
        source_page: productPath,
        suggestion: `Redirect exists for ${productPath}`,
        is_resolved: true,
        scanned_at: now,
      });
    }

    const images = parseImages(product.images);
    for (const img of images) {
      if (!img.url) continue;
      if (isLikelyBrokenUrl(img.url)) {
        broken.push({
          id: `scan-img-${product.id}-${img.url.slice(0, 20)}`,
          store_id: storeId,
          url: img.url,
          link_type: "image",
          status_code: 404,
          source_page: productPath,
          suggestion: "Replace or re-upload the broken product image",
          is_resolved: false,
          scanned_at: now,
        });
      }
    }
  }

  const redirectTargets = redirects.filter((r) => r.is_active);
  for (const redirect of redirectTargets) {
    if (
      redirect.to_path.startsWith("/") &&
      !productPathExists(redirect.to_path, products) &&
      !isValidStaticPath(redirect.to_path)
    ) {
      broken.push({
        id: `scan-redirect-${redirect.from_path}`,
        store_id: storeId,
        url: `${baseUrl}${redirect.to_path}`,
        link_type: "internal",
        status_code: 404,
        source_page: redirect.from_path,
        suggestion: `Redirect target ${redirect.to_path} may not exist`,
        is_resolved: false,
        scanned_at: now,
      });
    }
  }

  if (broken.length > 0) {
    await supabase.from("seo_broken_links").upsert(
      broken.map((b) => ({
        store_id: b.store_id,
        url: b.url,
        link_type: b.link_type,
        status_code: b.status_code,
        source_page: b.source_page,
        suggestion: b.suggestion,
        is_resolved: b.is_resolved,
        scanned_at: b.scanned_at,
      })),
      { onConflict: "store_id,url,link_type", ignoreDuplicates: false },
    );
  }

  return broken.filter((b) => !b.is_resolved);
}

function parseImages(raw: unknown): Array<{ url?: string }> {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is { url?: string } =>
      typeof item === "object" && item !== null,
  );
}

function isLikelyBrokenUrl(url: string): boolean {
  if (!url.trim()) return true;
  if (url === "#" || url === "null" || url === "undefined") return true;
  if (url.startsWith("blob:")) return false;
  return false;
}

function productPathExists(path: string, products: ProductRow[]): boolean {
  const match = path.match(/^\/products\/(.+)$/);
  if (!match) return false;
  return products.some((p) => p.slug === match[1] && p.status === "active");
}

function isValidStaticPath(path: string): boolean {
  const staticPaths = ["/", "/collections", "/pages", "/blog", "/about", "/contact"];
  return staticPaths.includes(path);
}
