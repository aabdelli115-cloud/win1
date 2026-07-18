const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Builds a URL-safe product slug from a name (Latin) or falls back for Arabic. */
export function slugifyProductName(name: string): string {
  const normalized = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (normalized.length >= 2) {
    return normalized.slice(0, 80);
  }

  return `product-${Date.now().toString(36)}`;
}

export function isValidProductSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug) && slug.length >= 2 && slug.length <= 80;
}

export function withProductSlugSuffix(base: string, suffix: string): string {
  const trimmed = `${base}-${suffix}`.slice(0, 80).replace(/-$/, "");
  return trimmed.length >= 2 ? trimmed : `product-${suffix}`.slice(0, 80);
}
