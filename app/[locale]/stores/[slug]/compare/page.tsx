import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getStoreBySlug } from "@/infrastructure/store/get-store-by-slug";
import { getActiveProducts } from "@/features/storefront/lib/queries";
import { mapProductsToCards } from "@/features/storefront/lib/discovery";
import { ComparePageClient } from "@/features/storefront/ui/shopping/compare-page-client";
import { StorefrontBreadcrumbs } from "@/features/storefront/ui/product/storefront-breadcrumbs";
import { storePath } from "@/features/storefront/lib/urls";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);
  if (!store) return { title: "Compare" };

  return {
    title: `Compare Products | ${store.name}`,
    description: `Compare products side by side at ${store.name}.`,
    robots: { index: false, follow: false },
  };
}

export default async function ComparePage({ params }: Props) {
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
          { label: t("compare.title") },
        ]}
      />

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("compare.title")}</h1>
        <p className="mt-2 text-sm text-[var(--theme-muted-text)]">{t("compare.subtitle")}</p>
      </div>

      <ComparePageClient
        storeSlug={store.slug}
        localeTag={localeTag}
        products={products}
      />
    </div>
  );
}
