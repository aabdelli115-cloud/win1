import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getStoreBySlug } from "@/infrastructure/store/get-store-by-slug";
import {
  generateSitemapEntries,
  serializeSitemapXml,
} from "@/features/seo/lib/sitemap/generate-sitemap";
import { mapGlobalSeoForm } from "@/features/seo/lib/queries";
import type { SitemapConfig } from "@/features/seo/lib/types";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);

  if (!store) {
    return new NextResponse("Store not found", { status: 404 });
  }

  const [settingsResult, seoResult, productsResult, collectionsResult, pagesResult] =
    await Promise.all([
      supabase.from("store_settings").select("*").eq("store_id", store.id).maybeSingle(),
      supabase.from("store_seo").select("*").eq("store_id", store.id).maybeSingle(),
      supabase
        .from("products")
        .select("slug, updated_at, images, category")
        .eq("store_id", store.id)
        .eq("status", "active"),
      supabase.from("collections").select("slug, updated_at").eq("store_id", store.id),
      supabase
        .from("page_seo_entries")
        .select("slug, updated_at, page_type, status")
        .eq("store_id", store.id)
        .eq("status", "published"),
    ]);

  const globalSettings = mapGlobalSeoForm(
    { id: store.id, name: store.name, slug: store.slug },
    settingsResult.data,
    seoResult.data,
  );
  const config = globalSettings.sitemapConfig as SitemapConfig;

  const categories = [
    ...new Set(
      (productsResult.data ?? [])
        .map((p) => p.category?.trim())
        .filter((c): c is string => Boolean(c)),
    ),
  ];

  const entries = generateSitemapEntries({
    storeSlug: store.slug,
    canonicalDomain: globalSettings.canonicalDomain,
    config,
    products: productsResult.data ?? [],
    collections: collectionsResult.data ?? [],
    categories,
    pages: (pagesResult.data ?? [])
      .filter((p) => p.page_type === "page")
      .map((p) => ({ slug: p.slug, updated_at: p.updated_at })),
    blogPosts: (pagesResult.data ?? [])
      .filter((p) => p.page_type === "blog")
      .map((p) => ({ slug: p.slug, updated_at: p.updated_at })),
  });

  const xml = serializeSitemapXml(entries);

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
