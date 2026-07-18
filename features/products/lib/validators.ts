import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_PRODUCT_IMAGES,
  PRODUCT_STATUSES,
} from "@/features/products/lib/constants";
import { isValidProductSlug } from "@/features/products/lib/slug";
import type { ProductFormValues, ProductStatus } from "@/features/products/lib/types";

export function validateProductForm(
  values: ProductFormValues,
): { ok: true } | { ok: false; error: string } {
  const name = values.name.trim();
  if (name.length < 2) {
    return { ok: false, error: "name_required" };
  }

  if (!isValidProductSlug(values.slug.trim())) {
    return { ok: false, error: "slug_invalid" };
  }

  if (values.priceAmount < 0) {
    return { ok: false, error: "price_invalid" };
  }

  if (
    values.compareAtPriceAmount != null &&
    values.compareAtPriceAmount < values.priceAmount
  ) {
    return { ok: false, error: "compare_at_invalid" };
  }

  if (values.inventoryQuantity < 0 || values.lowStockThreshold < 0) {
    return { ok: false, error: "inventory_invalid" };
  }

  if (values.images.length > MAX_PRODUCT_IMAGES) {
    return { ok: false, error: "images_limit" };
  }

  if (!PRODUCT_STATUSES.includes(values.status)) {
    return { ok: false, error: "status_invalid" };
  }

  return { ok: true };
}

export function isProductStatus(value: string): value is ProductStatus {
  return PRODUCT_STATUSES.includes(value as ProductStatus);
}

export function validateImageFile(
  file: File,
): { ok: true } | { ok: false; error: string } {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    return { ok: false, error: "image_type" };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { ok: false, error: "image_size" };
  }
  return { ok: true };
}
