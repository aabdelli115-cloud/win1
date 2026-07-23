export function keywordsToString(keywords: string[] | null | undefined): string {
  return (keywords ?? []).join(", ");
}

export function keywordsFromString(value: string): string[] {
  return value
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
}

export function buildStoreBaseUrl(
  storeSlug: string,
  canonicalDomain?: string | null,
): string {
  if (canonicalDomain) {
    const domain = canonicalDomain.replace(/\/$/, "");
    if (domain.startsWith("http")) return domain;
    return `https://${domain}`;
  }
  return `https://${storeSlug}.winmax.dz`;
}
