/** Public storefront URL shown after onboarding. */
export function buildStorePublicUrl(slug: string): string {
  return `https://${slug}.winmax.dz`;
}

/** Preview URL during local development. */
export function buildStorePreviewUrl(slug: string): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim()?.replace(/\/+$/, "");
  const base = configured ?? "http://localhost:3000";
  return `${base}/stores/${slug}`;
}
