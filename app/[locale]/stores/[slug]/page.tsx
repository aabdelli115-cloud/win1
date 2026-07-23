import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getStoreBySlug } from "@/infrastructure/store/get-store-by-slug";
import {
  getActiveProducts,
  getStoreCollections,
} from "@/features/storefront/lib/queries";
import {
  getNewArrivals,
  getTrendingProducts,
  mapProductsToCards,
} from "@/features/storefront/lib/discovery";
import { buildStoreMetadata } from "@/features/seo/lib/metadata/build-metadata";
import { mapGlobalSeoForm } from "@/features/seo/lib/queries";
import {
  buildStoreJsonLd,
  serializeJsonLd,
} from "@/features/seo/lib/structured-data/generator";
import { buildStoreBaseUrl } from "@/features/seo/lib/queries";
import { CollectionStrip, StoreHero } from "@/features/storefront/ui/home/store-hero";
import { ProductDiscoverySection } from "@/features/storefront/ui/discovery/product-discovery-section";
import { ProductGrid } from "@/features/storefront/ui/product/product-grid";
import { EmptyState } from "@/components/ui/empty-state";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);
  if (!store) return { title: "Store" };

  const [settingsResult, seoResult] = await Promise.all([
    supabase.from("store_settings").select("*").eq("store_id", store.id).maybeSingle(),
    supabase.from("store_seo").select("*").eq("store_id", store.id).maybeSingle(),
  ]);

  const globalSettings = mapGlobalSeoForm(
    { id: store.id, name: store.name, slug: store.slug, description: store.description },
    settingsResult.data,
    seoResult.data,
  );

  return buildStoreMetadata({
    storeSlug: store.slug,
    storeName: store.name,
    description: store.description,
    globalSettings,
  });
}

export default async function StoreHomePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("storefront");
  const localeTag = locale === "ar" ? "ar-DZ" : locale;

  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);

  if (!store) notFound();

  const [products, collections, seoResult, newArrivals, trending] = await Promise.all([
    getActiveProducts(supabase, store.id),
    getStoreCollections(supabase, store.id),
    supabase.from("store_seo").select("structured_data").eq("store_id", store.id).maybeSingle(),
    getNewArrivals(supabase, store.id, 8),
    getTrendingProducts(supabase, store.id, 8),
  ]);

  const structuredData = (seoResult.data?.structured_data ?? {}) as Record<string, boolean>;
  const baseUrl = buildStoreBaseUrl(store.slug);
  const jsonLdSchemas = buildStoreJsonLd({
    storeName: store.name,
    storeUrl: baseUrl,
    description: store.description,
    logo: store.logo_url,
    language: locale,
    structuredData,
  });
  const jsonLd = jsonLdSchemas.length > 0 ? serializeJsonLd(jsonLdSchemas) : null;

  const productCards = mapProductsToCards(products);

  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      ) : null}

      <StoreHero
        storeSlug={store.slug}
        storeName={store.name}
        description={store.description}
      />

      <CollectionStrip storeSlug={store.slug} collections={collections} />

      <ProductDiscoverySection
        storeSlug={store.slug}
        localeTag={localeTag}
        title={t("discovery.newArrivals")}
        products={newArrivals}
        id="new-arrivals"
      />

      <ProductDiscoverySection
        storeSlug={store.slug}
        localeTag={localeTag}
        title={t("discovery.trending")}
        products={trending}
        id="trending-products"
      />

      <section className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 id="products" className="text-2xl font-bold sm:text-3xl">
              {t("home.allProducts")}
            </h2>
            <p className="mt-2 text-sm text-[var(--theme-muted-text)]">
              {t("home.productsCount", { count: products.length })}
            </p>
          </div>
        </div>

        {productCards.length === 0 ? (
          <EmptyState
            title={t("home.emptyTitle")}
            description={t("home.emptyDescription")}
          />
        ) : (
          <ProductGrid
            storeSlug={store.slug}
            products={productCards}
            localeTag={localeTag}
          />
        )}
      </section>
    </>
  );
}
