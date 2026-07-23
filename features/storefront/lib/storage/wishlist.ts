"use client";

import { readStorage, storageKey, writeStorage } from "@/features/storefront/lib/storage/client-storage";

export function getWishlist(storeSlug: string): string[] {
  return readStorage<string[]>(storageKey(storeSlug, "wishlist"), []);
}

export function isWishlisted(storeSlug: string, productId: string): boolean {
  return getWishlist(storeSlug).includes(productId);
}

export function toggleWishlist(storeSlug: string, productId: string): string[] {
  const current = getWishlist(storeSlug);
  const next = current.includes(productId)
    ? current.filter((id) => id !== productId)
    : [...current, productId];
  writeStorage(storageKey(storeSlug, "wishlist"), next);
  return next;
}
