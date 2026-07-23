import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getStoreBySlug } from "@/infrastructure/store/get-store-by-slug";
import {
  parseProductImages,
  resolveCoverImage,
} from "@/features/products/lib/images";
import { parseProductMetadata } from "@/features/products/lib/metadata";
import { ProductLandingClient } from "@/features/storefront/ui/product-landing-client";
import {
  getRelatedProducts,
  getRecommendedProducts,
} from "@/features/storefront/lib/discovery";
import { parseProductReviews, summarizeReviews } from "@/features/storefront/lib/reviews";
import {
  getActiveProductBySlug,
  isProductSoldOut,
} from "@/features/storefront/lib/queries";
import { buildProductMetadata } from "@/features/seo/lib/metadata/build-metadata";
import { mapGlobalSeoForm, buildStoreBaseUrl } from "@/features/seo/lib/queries";
import {
  generateBreadcrumbSchema,
  generateProductSchema,
  serializeJsonLd,
} from "@/features/seo/lib/structured-data/generator";
import type { Locale } from "@/shared/i18n/config";

type Props = {
  params: Promise<{ locale: string; slug: string; productSlug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, productSlug } = await params;
  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);

  if (!store) {
    return { title: "Product" };
  }

  const product = await getActiveProductBySlug(supabase, store.id, productSlug);
  if (!product) {
    return { title: "Product" };
  }

  const [settingsResult, seoResult, productSeoResult] = await Promise.all([
    supabase.from("store_settings").select("*").eq("store_id", store.id).maybeSingle(),
    supabase.from("store_seo").select("*").eq("store_id", store.id).maybeSingle(),
    supabase.from("product_seo").select("*").eq("product_id", product.id).maybeSingle(),
  ]);

  const globalSettings = mapGlobalSeoForm(
    { id: store.id, name: store.name, slug: store.slug },
    settingsResult.data,
    seoResult.data,
  );
  const images = parseProductImages(product.images);
  const cover = resolveCoverImage(images, product.cover_image_url);
  const extendedSeo = productSeoResult.data;

  return buildProductMetadata({
    storeSlug: store.slug,
    storeName: store.name,
    productName: product.name,
    productSlug: product.slug,
    description: product.short_description ?? product.description,
    seoTitle: product.seo_title ?? extendedSeo?.title,
    seoDescription: product.seo_description ?? extendedSeo?.description,
    imageUrl: cover,
    canonicalDomain: globalSettings.canonicalDomain,
    globalSettings,
    ogTitle: extendedSeo?.og_title,
    ogDescription: extendedSeo?.og_description,
    ogImageUrl: extendedSeo?.og_image_url ?? undefined,
    robots: extendedSeo?.robots,
    price: product.price_amount,
    currency: "DZD",
  });
}

export default async function StoreProductPage({ params }: Props) {
  const { locale, slug, productSlug } = await params;
  setRequestLocale(locale);

  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);

  if (!store) {
    notFound();
  }

  const product = await getActiveProductBySlug(supabase, store.id, productSlug);

  if (!product) {
    notFound();
  }

  const [seoResult, relatedProducts, recommendedProducts] = await Promise.all([
    supabase
      .from("store_seo")
      .select("structured_data")
      .eq("store_id", store.id)
      .maybeSingle(),
    getRelatedProducts(supabase, store.id, product),
    getRecommendedProducts(supabase, store.id, product.id),
  ]);

  const images = parseProductImages(product.images);
  const cover = resolveCoverImage(images, product.cover_image_url);
  const meta = parseProductMetadata(product.metadata);
  const reviews = parseProductReviews(product.metadata);
  const reviewSummary = summarizeReviews(reviews);
  const localeTag = locale === "ar" ? "ar-DZ" : locale;

  const baseUrl = buildStoreBaseUrl(store.slug);
  const productUrl = `${baseUrl}/products/${product.slug}`;
  const structuredData = (seoResult.data?.structured_data ?? {}) as Record<
    string,
    boolean
  >;

  const jsonLdSchemas = [];

  if (structuredData.product !== false) {
    const productSchema = generateProductSchema({
      name: product.name,
      description: product.short_description ?? product.description,
      image: cover ?? undefined,
      url: productUrl,
      sku: product.id,
      brand: product.brand,
      price: product.price_amount,
      currency: "DZD",
      availability: isProductSoldOut(product) ? "OutOfStock" : "InStock",
    });

    if (reviewSummary.totalReviews > 0) {
      Object.assign(productSchema, {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: reviewSummary.averageRating,
          reviewCount: reviewSummary.totalReviews,
        },
      });
    }

    jsonLdSchemas.push(productSchema);
  }

  if (structuredData.breadcrumb !== false) {
    jsonLdSchemas.push(
      generateBreadcrumbSchema({
        items: [
          { name: store.name, url: baseUrl },
          { name: product.name, url: productUrl },
        ],
      }),
    );
  }

  const jsonLd =
    jsonLdSchemas.length > 0 ? serializeJsonLd(jsonLdSchemas) : null;

  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      ) : null}

      <ProductLandingClient
        store={{ id: store.id, name: store.name, slug: store.slug }}
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          shortDescription: product.short_description,
          description: product.description,
          priceAmount: product.price_amount,
          compareAtPrice: product.compare_at_price_amount,
          coverImageUrl: cover,
          images,
          variantsRaw: product.variants,
          soldOut: isProductSoldOut(product),
        }}
        locale={locale as Locale}
        localeTag={localeTag}
        primaryColor={
          meta.landingPage.enabled ? meta.landingPage.primaryColor : undefined
        }
        reviews={reviews}
        relatedProducts={relatedProducts}
        recommendedProducts={recommendedProducts}
      />
    </>
  );
}
