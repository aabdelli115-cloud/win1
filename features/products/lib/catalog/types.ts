import type { Database } from "@/infrastructure/supabase/database.types";

export type ProductTypeRow = Database["public"]["Tables"]["product_types"]["Row"];
export type VendorRow = Database["public"]["Tables"]["vendors"]["Row"];
export type BrandRow = Database["public"]["Tables"]["brands"]["Row"];
export type CollectionRow = Database["public"]["Tables"]["collections"]["Row"];
export type ProductAttributeRow =
  Database["public"]["Tables"]["product_attributes"]["Row"];
export type ProductMediaRow = Database["public"]["Tables"]["product_media"]["Row"];
export type InventoryLocationRow =
  Database["public"]["Tables"]["inventory_locations"]["Row"];
export type ProductCostHistoryRow =
  Database["public"]["Tables"]["product_cost_history"]["Row"];
export type ProductSeoRow = Database["public"]["Tables"]["product_seo"]["Row"];
export type ProductAiMetadataRow =
  Database["public"]["Tables"]["product_ai_metadata"]["Row"];

export type ProductMediaType = Database["public"]["Enums"]["product_media_type"];
export type CollectionType = Database["public"]["Enums"]["collection_type"];
export type AttributeValueType =
  Database["public"]["Enums"]["product_attribute_value_type"];

/** Future catalog FK ids stored in products.metadata until normalized tables ship. */
export type ProductOrganization = {
  vendorId: string | null;
  brandId: string | null;
  productTypeId: string | null;
  collectionIds: string[];
};

export const EMPTY_PRODUCT_ORGANIZATION: ProductOrganization = {
  vendorId: null,
  brandId: null,
  productTypeId: null,
  collectionIds: [],
};
