import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getStoreBySlug } from "@/infrastructure/store/get-store-by-slug";
import { getActiveProducts } from "@/features/storefront/lib/queries";
import { mapProductsToCards } from "@/features/storefront/lib/discovery";
import { WishlistPageClient } from "@/features/storefront/ui/shopping/wishlist-page-client";
import { StorefrontBreadcrumbs } from "@/features/storefront/ui/product/storefront-breadcrumbs";
import { storePath } from "@/features/storefront/lib/urls";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);
  if (!store) return { title: "Wishlist" };

  return {
    title: `Wishlist | ${store.name}`,
    description: `Your saved products at ${store.name}.`,
    robots: { index: false, follow: false },
  };
}

export default async function WishlistPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("storefront");
  const localeTag = locale === "ar" ? "ar-DZ" : locale;

  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);
  if (!store) notFound();

  const products = mapProductsToCards(await getActiveProducts(supabase, store.id));

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <StorefrontBreadcrumbs
        items={[
          { label: store.name, href: storePath(store.slug) },
          { label: t("wishlist.title") },
        ]}
      />

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("wishlist.title")}</h1>
        <p className="mt-2 text-sm text-[var(--theme-muted-text)]">{t("wishlist.subtitle")}</p>
      </div>

      <WishlistPageClient
        storeSlug={store.slug}
        localeTag={localeTag}
        products={products}
      />
    </div>
  );
}
