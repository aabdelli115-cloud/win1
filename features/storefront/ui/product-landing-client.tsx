"use client";

import { formatDzd } from "@/features/products/lib/format";
import { parseVariants } from "@/features/products/lib/variants";
import {
  OrderFormCard,
  type OrderFormProduct,
} from "@/features/storefront/ui/order-form/order-form-card";
import type { Locale } from "@/shared/i18n/config";

type ProductLandingClientProps = {
  store: {
    id: string;
    name: string;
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
    variantsRaw: unknown;
  };
  locale: Locale;
  localeTag: string;
  primaryColor?: string;
};

export function ProductLandingClient({
  store,
  product,
  locale,
  localeTag,
  primaryColor,
}: ProductLandingClientProps) {
  const orderProduct: OrderFormProduct = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    priceAmount: product.priceAmount,
    compareAtPrice: product.compareAtPrice,
    coverImageUrl: product.coverImageUrl,
    variants: parseVariants(product.variantsRaw),
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-12 xl:grid-cols-[minmax(0,1fr)_440px]">
      <div className="space-y-8 pb-28 lg:pb-0">
        <div className="overflow-hidden rounded-3xl border border-border/60 bg-white shadow-soft-lg">
          {product.coverImageUrl ? (
            <div className="relative aspect-[4/5] bg-surface sm:aspect-square">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.coverImageUrl}
                alt={product.name}
                className="size-full object-cover"
              />
            </div>
          ) : (
            <div className="flex aspect-[4/5] items-center justify-center bg-muted/40 text-sm text-muted-foreground sm:aspect-square">
              —
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="space-y-3">
            <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.5rem] lg:leading-tight">
              {product.name}
            </h1>
            {product.shortDescription ? (
              <p className="text-lg leading-relaxed text-muted-foreground">
                {product.shortDescription}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <p className="text-3xl font-bold text-primary">
              {formatDzd(product.priceAmount, localeTag)}
            </p>
            {product.compareAtPrice != null &&
            product.compareAtPrice > product.priceAmount ? (
              <p className="text-lg text-muted-foreground line-through">
                {formatDzd(product.compareAtPrice, localeTag)}
              </p>
            ) : null}
          </div>
        </div>

        {product.description ? (
          <div className="rounded-3xl border border-border/60 bg-white p-6 shadow-soft-md">
            <p className="whitespace-pre-wrap text-sm leading-7 text-foreground/90">
              {product.description}
            </p>
          </div>
        ) : null}
      </div>

      <div className="lg:sticky lg:top-8">
        <OrderFormCard
          storeId={store.id}
          product={orderProduct}
          locale={locale}
          localeTag={localeTag}
          primaryColor={primaryColor}
        />
      </div>
    </div>
  );
}
