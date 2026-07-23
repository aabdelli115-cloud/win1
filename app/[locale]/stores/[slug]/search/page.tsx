import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getStoreBySlug } from "@/infrastructure/store/get-store-by-slug";
import {
  getActiveProducts,
  getStoreCollections,
} from "@/features/storefront/lib/queries";
import { mapProductsToCards } from "@/features/storefront/lib/discovery";
import { SearchPageClient } from "@/features/storefront/ui/search/search-page-client";
import { StorefrontBreadcrumbs } from "@/features/storefront/ui/product/storefront-breadcrumbs";
import { storePath } from "@/features/storefront/lib/urls";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ q?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { q } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);
  if (!store) return { title: "Search" };

  const title = q?.trim()
    ? `Search: ${q.trim()} | ${store.name}`
    : `Search | ${store.name}`;

  return {
    title,
    description: `Search products and collections at ${store.name}.`,
    robots: { index: false, follow: true },
  };
}

export default async function StoreSearchPage({ params, searchParams }: Props) {
  const { locale, slug } = await params;
  const { q = "" } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("storefront");
  const localeTag = locale === "ar" ? "ar-DZ" : locale;

  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);
  if (!store) notFound();

  const [products, collections] = await Promise.all([
    getActiveProducts(supabase, store.id),
    getStoreCollections(supabase, store.id),
  ]);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <StorefrontBreadcrumbs
        items={[
          { label: store.name, href: storePath(store.slug) },
          { label: t("search.title") },
        ]}
      />

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("search.title")}</h1>
        {q.trim() ? (
          <p className="mt-2 text-sm text-[var(--theme-muted-text)]">
            {t("search.resultsFor", { query: q.trim() })}
          </p>
        ) : null}
      </div>

      <SearchPageClient
        storeSlug={store.slug}
        localeTag={localeTag}
        initialQuery={q}
        products={mapProductsToCards(products)}
        collections={collections}
      />
    </div>
  );
}
