"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import type { StorefrontProductCard } from "@/features/storefront/lib/types";
import { filterProducts } from "@/features/storefront/lib/catalog";
import { collectionPath, searchPath } from "@/features/storefront/lib/urls";
import { CollectionCatalog } from "@/features/storefront/ui/catalog/collection-catalog";
import { EmptyState } from "@/components/ui/empty-state";

type SearchCollection = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
};

type SearchPageClientProps = {
  storeSlug: string;
  localeTag: string;
  initialQuery: string;
  products: StorefrontProductCard[];
  collections: SearchCollection[];
};

export function SearchPageClient({
  storeSlug,
  localeTag,
  initialQuery,
  products,
  collections,
}: SearchPageClientProps) {
  const t = useTranslations("storefront");
  const [query, setQuery] = useState(initialQuery);

  const q = query.trim().toLowerCase();

  const matchedCollections = useMemo(() => {
    if (!q) return [];
    return collections.filter((c) => {
      const haystack = [c.name, c.description, c.slug].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }, [collections, q]);

  const matchedProducts = useMemo(() => {
    if (!q) return [];
    return filterProducts(products, { query: q });
  }, [products, q]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    window.history.replaceState(null, "", searchPath(storeSlug, query));
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="storefront-card flex gap-3 p-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("search.placeholder")}
          className="min-w-0 flex-1 rounded-lg border border-[var(--theme-border)] bg-transparent px-4 py-2.5 text-base outline-none focus:ring-2 focus:ring-[var(--theme-primary)]"
          aria-label={t("search.title")}
        />
        <button type="submit" className="storefront-btn-primary shrink-0 px-6">
          {t("nav.search")}
        </button>
      </form>

      {!q ? (
        <EmptyState
          title={t("search.emptyQueryTitle")}
          description={t("search.emptyQueryDescription")}
        />
      ) : matchedProducts.length === 0 && matchedCollections.length === 0 ? (
        <EmptyState
          title={t("search.noResults")}
          description={t("search.noResultsDescription")}
        />
      ) : (
        <>
          {matchedCollections.length > 0 ? (
            <section aria-labelledby="search-collections-heading">
              <h2 id="search-collections-heading" className="mb-4 text-lg font-semibold">
                {t("search.collectionsHeading")}
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {matchedCollections.map((collection) => (
                  <li key={collection.id}>
                    <Link
                      href={collectionPath(storeSlug, collection.slug)}
                      className="storefront-card flex items-center gap-4 p-4 transition-shadow hover:shadow-md"
                    >
                      <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-[var(--theme-surface)]">
                        {collection.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={collection.image_url}
                            alt=""
                            className="size-full object-cover"
                            loading="lazy"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{collection.name}</p>
                        <p className="text-xs text-[var(--theme-muted-text)]">
                          {t("search.collection")}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {matchedProducts.length > 0 ? (
            <section aria-labelledby="search-products-heading">
              <h2 id="search-products-heading" className="mb-4 text-lg font-semibold">
                {t("search.productsHeading", { count: matchedProducts.length })}
              </h2>
              <CollectionCatalog
                storeSlug={storeSlug}
                localeTag={localeTag}
                products={matchedProducts}
              />
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
