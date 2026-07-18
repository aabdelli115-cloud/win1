const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Converts a store name into a URL-safe slug. */
export function slugifyStoreName(name: string): string {
  const normalized = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (normalized.length >= 3) {
    return normalized.slice(0, 63);
  }

  return "";
}

export function isValidStoreSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug) && slug.length >= 3 && slug.length <= 63;
}

/** Builds a unique slug, appending a suffix on collision. */
export function withSlugSuffix(base: string, suffix: string): string {
  const trimmed = `${base}-${suffix}`.slice(0, 63).replace(/-$/, "");
  return trimmed.length >= 3 ? trimmed : `store-${suffix}`.slice(0, 63);
}
