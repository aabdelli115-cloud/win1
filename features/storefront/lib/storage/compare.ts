"use client";

const MAX_COMPARE = 4;

import { readStorage, storageKey, writeStorage } from "@/features/storefront/lib/storage/client-storage";

export function getCompareList(storeSlug: string): string[] {
  return readStorage<string[]>(storageKey(storeSlug, "compare"), []);
}

export function toggleCompare(storeSlug: string, productId: string): {
  list: string[];
  added: boolean;
  full: boolean;
} {
  const current = getCompareList(storeSlug);

  if (current.includes(productId)) {
    const list = current.filter((id) => id !== productId);
    writeStorage(storageKey(storeSlug, "compare"), list);
    return { list, added: false, full: false };
  }

  if (current.length >= MAX_COMPARE) {
    return { list: current, added: false, full: true };
  }

  const list = [...current, productId];
  writeStorage(storageKey(storeSlug, "compare"), list);
  return { list, added: true, full: false };
}
