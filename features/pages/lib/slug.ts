const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugifyPageName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function isValidPageSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug) && slug.length >= 1 && slug.length <= 80;
}

export function withPageSlugSuffix(base: string, suffix: string): string {
  const trimmed = base.slice(0, Math.max(1, 80 - suffix.length - 1));
  return `${trimmed}-${suffix}`;
}

export function ensurePageSlug(nameOrSlug: string): string {
  const slug = isValidPageSlug(nameOrSlug)
    ? nameOrSlug
    : slugifyPageName(nameOrSlug);
  return slug || "page";
}
