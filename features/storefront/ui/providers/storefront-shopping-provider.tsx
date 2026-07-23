"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import type { StorefrontProductCard } from "@/features/storefront/lib/types";

const QuickViewModal = dynamic(
  () =>
    import("@/features/storefront/ui/shopping/quick-view-modal").then(
      (m) => m.QuickViewModal,
    ),
  { ssr: false },
);

type StorefrontShoppingContextValue = {
  storeSlug: string;
  localeTag: string;
  openQuickView: (product: StorefrontProductCard) => void;
  closeQuickView: () => void;
  refreshBadges: () => void;
  badgeVersion: number;
};

const StorefrontShoppingContext = createContext<StorefrontShoppingContextValue | null>(
  null,
);

export function useStorefrontShopping() {
  const ctx = useContext(StorefrontShoppingContext);
  if (!ctx) {
    throw new Error("useStorefrontShopping must be used within StorefrontShoppingProvider");
  }
  return ctx;
}

type StorefrontShoppingProviderProps = {
  storeSlug: string;
  localeTag: string;
  children: ReactNode;
};

export function StorefrontShoppingProvider({
  storeSlug,
  localeTag,
  children,
}: StorefrontShoppingProviderProps) {
  const [quickViewProduct, setQuickViewProduct] = useState<StorefrontProductCard | null>(
    null,
  );
  const [badgeVersion, setBadgeVersion] = useState(0);

  const refreshBadges = useCallback(() => {
    setBadgeVersion((v) => v + 1);
  }, []);

  const value = useMemo(
    () => ({
      storeSlug,
      localeTag,
      openQuickView: setQuickViewProduct,
      closeQuickView: () => setQuickViewProduct(null),
      refreshBadges,
      badgeVersion,
    }),
    [storeSlug, localeTag, refreshBadges, badgeVersion],
  );

  return (
    <StorefrontShoppingContext.Provider value={value}>
      {children}
      {quickViewProduct ? (
        <QuickViewModal
          storeSlug={storeSlug}
          product={quickViewProduct}
          localeTag={localeTag}
          onClose={() => setQuickViewProduct(null)}
        />
      ) : null}
    </StorefrontShoppingContext.Provider>
  );
}
