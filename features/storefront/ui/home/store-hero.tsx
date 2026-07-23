"use client";

import { Link } from "@/shared/i18n/navigation";
import { useTranslations } from "next-intl";
import { ShieldCheck, Truck, Wallet } from "lucide-react";
import { collectionPath, storePath } from "@/features/storefront/lib/urls";
import type { StorefrontCollection } from "@/features/storefront/lib/queries";

type StoreHeroProps = {
  storeSlug: string;
  storeName: string;
  description?: string | null;
};

export function StoreHero({ storeSlug, storeName, description }: StoreHeroProps) {
  const t = useTranslations("storefront");

  return (
    <section className="border-b border-[var(--theme-border)] bg-[var(--theme-surface)]">
      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--theme-primary)]">
            {t("home.welcome")}
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            {storeName}
          </h1>
          {description ? (
            <p className="mt-4 text-base leading-relaxed text-[var(--theme-muted-text)] sm:text-lg">
              {description}
            </p>
          ) : (
            <p className="mt-4 text-base text-[var(--theme-muted-text)]">{t("home.subtitle")}</p>
          )}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href={`${storePath(storeSlug)}#products`} className="storefront-btn-primary">
              {t("home.shopNow")}
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
          <TrustPill icon={Wallet} label={t("trust.cod")} />
          <TrustPill icon={Truck} label={t("trust.delivery")} />
          <TrustPill icon={ShieldCheck} label={t("trust.privacy")} />
        </div>
      </div>
    </section>
  );
}

function TrustPill({
  icon: Icon,
  label,
}: {
  icon: typeof Wallet;
  label: string;
}) {
  return (
    <div className="storefront-card flex items-center gap-3 px-4 py-3">
      <Icon className="size-5 shrink-0 text-[var(--theme-primary)]" aria-hidden />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

type CollectionStripProps = {
  storeSlug: string;
  collections: StorefrontCollection[];
};

export function CollectionStrip({ storeSlug, collections }: CollectionStripProps) {
  const t = useTranslations("storefront");
  if (collections.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
      <h2 className="mb-6 text-xl font-bold sm:text-2xl">{t("home.collections")}</h2>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {collections.map((collection) => (
          <Link
            key={collection.id}
            href={collectionPath(storeSlug, collection.slug)}
            className="storefront-card min-w-[220px] shrink-0 overflow-hidden transition-transform hover:-translate-y-1"
          >
            <div className="aspect-[16/10] bg-[var(--theme-surface)]">
              {collection.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={collection.image_url}
                  alt={collection.name}
                  className="size-full object-cover"
                  loading="lazy"
                />
              ) : null}
            </div>
            <div className="p-4">
              <p className="font-semibold">{collection.name}</p>
              {collection.description ? (
                <p className="mt-1 line-clamp-2 text-sm text-[var(--theme-muted-text)]">
                  {collection.description}
                </p>
              ) : null}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
