"use client";

import { useTranslations } from "next-intl";
import { formatDzd } from "@/features/products/lib/format";
import type { ProductImage } from "@/features/products/lib/types";
import { parseVariants } from "@/features/products/lib/variants";
import type { ProductReview, StorefrontProductCard } from "@/features/storefront/lib/types";
import { summarizeReviews } from "@/features/storefront/lib/reviews";
import {
  OrderFormCard,
  type OrderFormProduct,
} from "@/features/storefront/ui/order-form/order-form-card";
import { ProductGallery } from "@/features/storefront/ui/product/product-gallery";
import { StorefrontBreadcrumbs } from "@/features/storefront/ui/product/storefront-breadcrumbs";
import {
  ProductDiscoverySection,
  RecentlyViewedSection,
} from "@/features/storefront/ui/discovery/product-discovery-section";
import { ProductReviews } from "@/features/storefront/ui/reviews/product-reviews";
import { StarRating } from "@/features/storefront/ui/reviews/star-rating";
import { RecentlyViewedTracker } from "@/features/storefront/ui/shopping/recently-viewed-tracker";
import { storePath } from "@/features/storefront/lib/urls";
import type { Locale } from "@/shared/i18n/config";

type ProductLandingClientProps = {
  store: {
    id: string;
    name: string;
    slug: string;
  };
  product: {
    id: string;
    name: string;
    slug: string;
    shortDescription: string | null;
    description: string | null;
    priceAmount: number;
    compareAtPrice: number | null;
    coverImageUrl: string | null;
    images: ProductImage[];
    variantsRaw: unknown;
    soldOut: boolean;
  };
  reviews: ProductReview[];
  relatedProducts: StorefrontProductCard[];
  recommendedProducts: StorefrontProductCard[];
  locale: Locale;
  localeTag: string;
  primaryColor?: string;
};

export function ProductLandingClient({
  store,
  product,
  reviews,
  relatedProducts,
  recommendedProducts,
  locale,
  localeTag,
  primaryColor,
}: ProductLandingClientProps) {
  const t = useTranslations("storefront");
  const reviewSummary = summarizeReviews(reviews);

  const orderProduct: OrderFormProduct = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    priceAmount: product.priceAmount,
    compareAtPrice: product.compareAtPrice,
    coverImageUrl: product.coverImageUrl,
    variants: parseVariants(product.variantsRaw),
  };

  const galleryImages =
    product.images.length > 0
      ? product.images
      : product.coverImageUrl
        ? [{ id: "cover", url: product.coverImageUrl, position: 0, alt: product.name }]
        : [];

  const onSale =
    product.compareAtPrice != null && product.compareAtPrice > product.priceAmount;

  return (
    <>
      <RecentlyViewedTracker
        storeSlug={store.slug}
        product={{
          id: product.id,
          slug: product.slug,
          name: product.name,
          coverImageUrl: product.coverImageUrl,
          priceAmount: product.priceAmount,
        }}
      />

      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <StorefrontBreadcrumbs
          items={[
            { label: store.name, href: storePath(store.slug) },
            { label: t("nav.shop"), href: `${storePath(store.slug)}#products` },
            { label: product.name },
          ]}
        />

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-12 xl:grid-cols-[minmax(0,1fr)_440px]">
          <div className="space-y-8 pb-28 lg:pb-0">
            <ProductGallery images={galleryImages} productName={product.name} />

            <div className="space-y-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.5rem] lg:leading-tight">
                    {product.name}
                  </h1>
                  {product.soldOut ? (
                    <span className="rounded-full bg-[var(--theme-surface)] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--theme-muted-text)]">
                      {t("product.soldOut")}
                    </span>
                  ) : null}
                </div>
                {product.shortDescription ? (
                  <p className="text-lg leading-relaxed text-[var(--theme-muted-text)]">
                    {product.shortDescription}
                  </p>
                ) : null}
              </div>

              {reviewSummary.totalReviews > 0 ? (
                <div className="flex items-center gap-2">
                  <StarRating value={reviewSummary.averageRating} />
                  <span className="text-sm text-[var(--theme-muted-text)]">
                    {t("reviews.count", { count: reviewSummary.totalReviews })}
                  </span>
                </div>
              ) : null}

              <div className="flex flex-wrap items-baseline gap-3">
                <p className="text-3xl font-bold text-[var(--theme-primary)]">
                  {formatDzd(product.priceAmount, localeTag)}
                </p>
                {onSale ? (
                  <p className="text-lg text-[var(--theme-muted-text)] line-through">
                    {formatDzd(product.compareAtPrice!, localeTag)}
                  </p>
                ) : null}
              </div>
            </div>

            {product.description ? (
              <div className="storefront-card p-6 shadow-sm">
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--theme-muted-text)]">
                  {t("product.details")}
                </h2>
                <div className="whitespace-pre-wrap text-sm leading-7 text-[var(--theme-text)]/90">
                  {product.description}
                </div>
              </div>
            ) : null}

            <ProductReviews reviews={reviews} />
          </div>

          <div className="lg:sticky lg:top-[calc(var(--theme-header-height)+1rem)]">
            <OrderFormCard
              storeId={store.id}
              product={orderProduct}
              locale={locale}
              localeTag={localeTag}
              primaryColor={primaryColor}
              disabled={product.soldOut}
              showMobileStickySubmit
            />
          </div>
        </div>
      </div>

      <ProductDiscoverySection
        storeSlug={store.slug}
        localeTag={localeTag}
        title={t("discovery.related")}
        products={relatedProducts}
        id="related-products"
      />

      <ProductDiscoverySection
        storeSlug={store.slug}
        localeTag={localeTag}
        title={t("discovery.recommended")}
        products={recommendedProducts}
        id="recommended-products"
      />

      <RecentlyViewedSection
        storeSlug={store.slug}
        localeTag={localeTag}
        excludeProductId={product.id}
      />
    </>
  );
}
