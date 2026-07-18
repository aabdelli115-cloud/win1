import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getStoreBySlug } from "@/infrastructure/store/get-store-by-slug";
import {
  parseProductImages,
  resolveCoverImage,
} from "@/features/products/lib/images";
import { getProductBySlug } from "@/features/products/lib/get-product-by-slug";
import { parseProductMetadata } from "@/features/products/lib/metadata";
import { ProductLandingClient } from "@/features/storefront/ui/product-landing-client";
import type { Locale } from "@/shared/i18n/config";

type Props = {
  params: Promise<{ locale: string; slug: string; productSlug: string }>;
};

export default async function StoreProductPage({ params }: Props) {
  const { locale, slug, productSlug } = await params;
  setRequestLocale(locale);

  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);

  if (!store) {
    notFound();
  }

  const product = await getProductBySlug(supabase, store.id, productSlug);

  if (!product) {
    notFound();
  }

  const images = parseProductImages(product.images);
  const cover = resolveCoverImage(images, product.cover_image_url);
  const meta = parseProductMetadata(product.metadata);
  const localeTag = locale === "ar" ? "ar-DZ" : locale;
  const t = await getTranslations("storefront");

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <header className="border-b border-border/60 bg-white/90 backdrop-blur-md">
        <div className="winmax-container flex h-16 items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {store.name}
            </p>
            <p className="font-display text-sm font-semibold text-foreground">
              {product.name}
            </p>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            {t("form.badge")}
          </span>
        </div>
      </header>

      <main className="winmax-container py-8 sm:py-12">
        <ProductLandingClient
          store={{ id: store.id, name: store.name }}
          product={{
            id: product.id,
            name: product.name,
            slug: product.slug,
            shortDescription: product.short_description,
            description: product.description,
            priceAmount: product.price_amount,
            compareAtPrice: product.compare_at_price_amount,
            coverImageUrl: cover,
            variantsRaw: product.variants,
          }}
          locale={locale as Locale}
          localeTag={localeTag}
          primaryColor={
            meta.landingPage.enabled ? meta.landingPage.primaryColor : undefined
          }
        />
      </main>
    </div>
  );
}
