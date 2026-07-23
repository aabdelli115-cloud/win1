import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getStoreBySlug } from "@/infrastructure/store/get-store-by-slug";
import {
  getCollectionBySlug,
  getCollectionProducts,
} from "@/features/storefront/lib/queries";
import { mapProductsToCards } from "@/features/storefront/lib/discovery";
import { StorefrontBreadcrumbs } from "@/features/storefront/ui/product/storefront-breadcrumbs";
import { CollectionCatalog } from "@/features/storefront/ui/catalog/collection-catalog";
import { storePath } from "@/features/storefront/lib/urls";
import { EmptyState } from "@/components/ui/empty-state";

type Props = {
  params: Promise<{ locale: string; slug: string; collectionSlug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, collectionSlug } = await params;
  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);
  if (!store) return { title: "Collection" };

  const collection = await getCollectionBySlug(supabase, store.id, collectionSlug);
  if (!collection) return { title: "Collection" };

  return {
    title: `${collection.name} | ${store.name}`,
    description: collection.description ?? undefined,
  };
}

export default async function CollectionPage({ params }: Props) {
  const { locale, slug, collectionSlug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("storefront");
  const localeTag = locale === "ar" ? "ar-DZ" : locale;

  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);
  if (!store) notFound();

  const collection = await getCollectionBySlug(supabase, store.id, collectionSlug);
  if (!collection) notFound();

  const products = await getCollectionProducts(supabase, store.id, collection.id);

  const productCards = mapProductsToCards(products);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <StorefrontBreadcrumbs
        items={[
          { label: store.name, href: storePath(store.slug) },
          { label: collection.name },
        ]}
      />

      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{collection.name}</h1>
        {collection.description ? (
          <p className="mt-3 text-base leading-relaxed text-[var(--theme-muted-text)]">
            {collection.description}
          </p>
        ) : null}
      </div>

      {productCards.length === 0 ? (
        <EmptyState
          title={t("collection.emptyTitle")}
          description={t("collection.emptyDescription")}
        />
      ) : (
        <CollectionCatalog
          storeSlug={store.slug}
          localeTag={localeTag}
          products={productCards}
        />
      )}
    </div>
  );
}
