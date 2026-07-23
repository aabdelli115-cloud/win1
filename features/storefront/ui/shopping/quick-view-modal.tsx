"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { formatDzd } from "@/features/products/lib/format";
import type { StorefrontProductCard } from "@/features/storefront/lib/types";
import { productPath } from "@/features/storefront/lib/urls";

type QuickViewModalProps = {
  storeSlug: string;
  product: StorefrontProductCard;
  localeTag: string;
  onClose: () => void;
};

export function QuickViewModal({
  storeSlug,
  product,
  localeTag,
  onClose,
}: QuickViewModalProps) {
  const t = useTranslations("storefront");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={t("quickView.title")}>
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-label={t("search.close")}
      />
      <div className="relative mx-auto flex min-h-full max-w-3xl items-end p-4 sm:items-center">
        <div className="storefront-card w-full overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300 sm:slide-in-from-bottom-0">
          <div className="flex items-center justify-between border-b border-[var(--theme-border)] px-4 py-3">
            <h2 className="font-semibold">{t("quickView.title")}</h2>
            <button type="button" onClick={onClose} aria-label={t("search.close")}>
              <X className="size-5" />
            </button>
          </div>

          <div className="grid gap-6 p-4 sm:grid-cols-2 sm:p-6">
            <div className="overflow-hidden rounded-2xl bg-[var(--theme-surface)]">
              {product.coverImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.coverImageUrl}
                  alt={product.name}
                  className="aspect-square size-full object-cover"
                />
              ) : null}
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold">{product.name}</h3>
                {product.shortDescription ? (
                  <p className="mt-2 text-sm text-[var(--theme-muted-text)]">
                    {product.shortDescription}
                  </p>
                ) : null}
              </div>

              <p className="text-2xl font-bold text-[var(--theme-primary)]">
                {formatDzd(product.priceAmount, localeTag)}
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href={productPath(storeSlug, product.slug)}
                  className="storefront-btn-primary flex-1 text-center"
                  onClick={onClose}
                >
                  {t("quickView.viewDetails")}
                </Link>
                {!product.soldOut ? (
                  <Link
                    href={productPath(storeSlug, product.slug)}
                    className="flex-1 rounded-xl border border-[var(--theme-border)] px-4 py-3 text-center font-semibold transition-colors hover:bg-[var(--theme-surface)]"
                    onClick={onClose}
                  >
                    {t("quickBuy.title")}
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
