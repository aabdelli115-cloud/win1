"use server";

import { createSupabaseAdminClient } from "@/infrastructure/supabase/admin";
import { getWilayaLabel } from "@/features/orders/lib/wilaya-labels";
import { parseVariants } from "@/features/products/lib/variants";
import {
  calculateOrderPricing,
  findVariantCombination,
  formatVariantLabel,
} from "@/features/storefront/lib/pricing";
import {
  hasValidationErrors,
  normalizeAlgerianPhone,
  validateOrderForm,
  type OrderFormValues,
} from "@/features/storefront/lib/validators";
import type { Locale } from "@/shared/i18n/config";

export type PlaceOrderPayload = OrderFormValues & {
  storeId: string;
  productId: string;
  productName: string;
  productSlug: string;
  coverImageUrl: string | null;
  basePrice: number;
  compareAtPrice: number | null;
  locale: Locale;
};

export type PlaceOrderResult =
  | { success: true; orderNumber: string }
  | { success: false; error: string; fieldErrors?: Record<string, string> };

async function nextOrderNumber(
  storeId: string,
): Promise<string> {
  const admin = createSupabaseAdminClient();
  const { count } = await admin
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("store_id", storeId);

  const seq = (count ?? 0) + 1;
  return `WM-${String(seq).padStart(5, "0")}`;
}

export async function placeOrderAction(
  payload: PlaceOrderPayload,
): Promise<PlaceOrderResult> {
  const admin = createSupabaseAdminClient();

  const { data: store } = await admin
    .from("stores")
    .select("id, status, currency")
    .eq("id", payload.storeId)
    .maybeSingle();

  if (!store || store.status !== "active") {
    return { success: false, error: "store_unavailable" };
  }

  const { data: product } = await admin
    .from("products")
    .select("id, name, slug, price_amount, compare_at_price_amount, cover_image_url, variants, status, store_id")
    .eq("id", payload.productId)
    .eq("store_id", payload.storeId)
    .maybeSingle();

  if (!product || product.status !== "active") {
    return { success: false, error: "product_unavailable" };
  }

  const variants = parseVariants(product.variants);
  const requiresVariant = variants.options.some(
    (option) => option.values.length > 0,
  );

  const fieldErrors = validateOrderForm(payload, requiresVariant);
  if (hasValidationErrors(fieldErrors)) {
    return {
      success: false,
      error: "validation_failed",
      fieldErrors: fieldErrors as Record<string, string>,
    };
  }

  const combination = requiresVariant
    ? findVariantCombination(variants.combinations, payload.selectedOptions)
    : null;

  if (requiresVariant && !combination) {
    return {
      success: false,
      error: "validation_failed",
      fieldErrors: { variant: "required" },
    };
  }

  const pricing = calculateOrderPricing({
    basePrice: product.price_amount,
    compareAtPrice: product.compare_at_price_amount,
    quantity: payload.quantity,
    shippingAmount: 0,
    variantCombination: combination,
  });

  const orderNumber = await nextOrderNumber(payload.storeId);
  const phone = normalizeAlgerianPhone(payload.phone);
  const wilayaName = getWilayaLabel(payload.province, payload.locale);
  const variantLabel = combination
    ? formatVariantLabel(combination.options)
    : null;

  const { error } = await admin.from("orders").insert({
    store_id: payload.storeId,
    order_number: orderNumber,
    status: "new",
    payment_method: "cod",
    payment_status: "pending",
    subtotal_amount: pricing.subtotal,
    shipping_amount: pricing.shipping,
    discount_amount: pricing.discount,
    total_amount: pricing.total,
    currency: store.currency ?? "DZD",
    customer_name: payload.customerName.trim(),
    customer_phone: phone,
    shipping_address: {
      wilaya: payload.province,
      wilaya_name: wilayaName,
      city: payload.municipality,
    },
    line_items: [
      {
        product_id: product.id,
        name: product.name,
        variant: variantLabel,
        image_url: payload.coverImageUrl ?? product.cover_image_url,
        quantity: payload.quantity,
        unit_price_amount: pricing.unitPrice,
        total_amount: pricing.subtotal,
      },
    ],
  });

  if (error) {
    return { success: false, error: "create_failed" };
  }

  return { success: true, orderNumber };
}
