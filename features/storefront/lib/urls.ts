export function storePath(storeSlug: string, path = ""): string {
  const normalized = path.startsWith("/") ? path : path ? `/${path}` : "";
  return `/stores/${storeSlug}${normalized}`;
}

export function productPath(storeSlug: string, productSlug: string): string {
  return storePath(storeSlug, `/products/${productSlug}`);
}

export function collectionPath(storeSlug: string, collectionSlug: string): string {
  return storePath(storeSlug, `/collections/${collectionSlug}`);
}

export function searchPath(storeSlug: string, query?: string): string {
  const base = storePath(storeSlug, "/search");
  if (!query?.trim()) return base;
  return `${base}?q=${encodeURIComponent(query.trim())}`;
}

export function comparePath(storeSlug: string): string {
  return storePath(storeSlug, "/compare");
}

export function wishlistPath(storeSlug: string): string {
  return storePath(storeSlug, "/wishlist");
}
