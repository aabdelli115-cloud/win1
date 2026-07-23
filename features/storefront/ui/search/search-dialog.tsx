"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/shared/i18n/navigation";
import { formatDzd } from "@/features/products/lib/format";
import type { SearchResultItem } from "@/features/storefront/lib/types";
import {
  collectionPath,
  productPath,
  searchPath,
} from "@/features/storefront/lib/urls";
import { cn } from "@/shared/lib/utils";

type SearchDialogProps = {
  storeSlug: string;
  localeTag: string;
  open: boolean;
  onClose: () => void;
};

export function SearchDialog({ storeSlug, localeTag, open, onClose }: SearchDialogProps) {
  const t = useTranslations("storefront");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const fetchResults = useCallback(
    async (value: string) => {
      const q = value.trim();
      if (!q) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(
          `/stores/${storeSlug}/api/search?q=${encodeURIComponent(q)}&limit=8`,
        );
        if (!res.ok) throw new Error("search_failed");
        const data = (await res.json()) as { results: SearchResultItem[] };
        setResults(data.results ?? []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [storeSlug],
  );

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      void fetchResults(query);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query, open, fetchResults]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={t("search.title")}>
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-label={t("search.close")}
      />
      <div className="relative mx-auto mt-[10vh] w-[min(100%,640px)] px-4">
        <div className="storefront-card overflow-hidden shadow-2xl">
          <div className="flex items-center gap-3 border-b border-[var(--theme-border)] px-4 py-3">
            <Search className="size-5 shrink-0 text-[var(--theme-muted-text)]" aria-hidden />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search.placeholder")}
              className="min-w-0 flex-1 bg-transparent text-base outline-none"
              aria-autocomplete="list"
              aria-controls="search-results-list"
            />
            {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            <button type="button" onClick={onClose} aria-label={t("search.close")}>
              <X className="size-5" />
            </button>
          </div>

          <div id="search-results-list" className="max-h-[50vh] overflow-y-auto p-2">
            {query.trim() && !loading && results.length === 0 ? (
              <p className="px-3 py-8 text-center text-sm text-[var(--theme-muted-text)]">
                {t("search.noResults")}
              </p>
            ) : null}

            <ul className="space-y-1">
              {results.map((item) => {
                const href =
                  item.type === "product"
                    ? productPath(storeSlug, item.slug)
                    : collectionPath(storeSlug, item.slug);
                return (
                  <li key={`${item.type}-${item.id}`}>
                    <Link
                      href={href}
                      onClick={onClose}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-[var(--theme-surface)]"
                    >
                      <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-[var(--theme-surface)]">
                        {item.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.imageUrl}
                            alt=""
                            className="size-full object-cover"
                            loading="lazy"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{item.name}</p>
                        <p className="text-xs text-[var(--theme-muted-text)]">
                          {item.type === "product"
                            ? formatDzd(item.priceAmount, localeTag)
                            : t("search.collection")}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {query.trim() ? (
            <div className="border-t border-[var(--theme-border)] p-3">
              <button
                type="button"
                className="storefront-btn-primary w-full"
                onClick={() => {
                  router.push(searchPath(storeSlug, query));
                  onClose();
                }}
              >
                {t("search.viewAll")}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

type SearchTriggerProps = {
  storeSlug: string;
  localeTag: string;
  className?: string;
};

export function SearchTrigger({ storeSlug, localeTag, className }: SearchTriggerProps) {
  const t = useTranslations("storefront");
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-[var(--theme-surface)]",
          className,
        )}
        aria-label={t("nav.search")}
      >
        <Search className="size-5" aria-hidden />
      </button>
      <SearchDialog
        storeSlug={storeSlug}
        localeTag={localeTag}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
