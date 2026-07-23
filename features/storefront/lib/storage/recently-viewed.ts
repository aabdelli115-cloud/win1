"use client";

import { readStorage, storageKey, writeStorage } from "@/features/storefront/lib/storage/client-storage";

export type RecentlyViewedItem = {
  productId: string;
  slug: string;
  name: string;
  coverImageUrl: string | null;
  priceAmount: number;
  viewedAt: string;
};

const MAX_ITEMS = 12;

export function getRecentlyViewed(storeSlug: string): RecentlyViewedItem[] {
  return readStorage<RecentlyViewedItem[]>(storageKey(storeSlug, "recent"), []);
}

export function trackRecentlyViewed(
  storeSlug: string,
  item: Omit<RecentlyViewedItem, "viewedAt">,
): RecentlyViewedItem[] {
  const now = new Date().toISOString();
  const current = getRecentlyViewed(storeSlug).filter((i) => i.productId !== item.productId);
  const next = [{ ...item, viewedAt: now }, ...current].slice(0, MAX_ITEMS);
  writeStorage(storageKey(storeSlug, "recent"), next);
  return next;
}
