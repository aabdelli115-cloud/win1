/**
 * Product organization architecture — categories, collections, tags, vendor, brand.
 * UI surfaces are gated; types and constants stay ready for full catalog management.
 */

export const ORGANIZATION_FEATURES = {
  categories: { enabled: true, source: "preset" as const },
  tags: { enabled: true, source: "inline" as const },
  brand: { enabled: true, source: "text" as const },
  vendor: { enabled: false, source: "entity" as const },
  collections: { enabled: false, source: "entity" as const },
  productTypes: { enabled: false, source: "entity" as const },
} as const;

export type OrganizationFeatureKey = keyof typeof ORGANIZATION_FEATURES;

export function isOrganizationFeatureEnabled(key: OrganizationFeatureKey): boolean {
  return ORGANIZATION_FEATURES[key].enabled;
}

/** Reserved for future server queries — returns empty until catalog CRUD ships. */
export async function listStoreCollections(_storeId: string): Promise<
  { id: string; name: string; slug: string }[]
> {
  return [];
}

export async function listStoreVendors(_storeId: string): Promise<
  { id: string; name: string; slug: string }[]
> {
  return [];
}

export async function listStoreBrands(_storeId: string): Promise<
  { id: string; name: string; slug: string }[]
> {
  return [];
}
