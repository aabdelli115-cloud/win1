"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import type { Json } from "@/infrastructure/supabase/database.types";
import { ensureSlug, buildProductMetadata } from "@/features/products/lib/form-defaults";
import {
  resolveCoverImage,
  serializeProductImages,
} from "@/features/products/lib/images";
import {
  isValidProductSlug,
  slugifyProductName,
  withProductSlugSuffix,
} from "@/features/products/lib/slug";
import { validateProductForm } from "@/features/products/lib/validators";
import type {
  ProductActionResult,
  ProductFormValues,
  ProductStatus,
} from "@/features/products/lib/types";

type OwnedStoreContext =
  | {
      supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
      store: NonNullable<Awaited<ReturnType<typeof getMerchantStore>>>;
      user: { id: string };
    }
  | { error: "auth_required" | "store_not_found" };

async function getOwnedStoreContext(): Promise<OwnedStoreContext> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "auth_required" };
  }

  const store = await getMerchantStore(supabase, user.id);

  if (!store) {
    return { error: "store_not_found" };
  }

  return { supabase, store, user };
}

async function resolveUniqueProductSlug(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  storeId: string,
  nameOrSlug: string,
  excludeId?: string,
): Promise<string | null> {
  const base = isValidProductSlug(nameOrSlug)
    ? nameOrSlug
    : slugifyProductName(nameOrSlug);

  if (!base) return null;

  const candidates = [
    base,
    ...Array.from({ length: 8 }, (_, i) =>
      withProductSlugSuffix(base, String(i + 2)),
    ),
  ];

  for (const candidate of candidates) {
    if (!isValidProductSlug(candidate)) continue;

    let query = supabase
      .from("products")
      .select("id")
      .eq("store_id", storeId)
      .eq("slug", candidate);

    if (excludeId) {
      query = query.neq("id", excludeId);
    }

    const { data } = await query.maybeSingle();

    if (!data) {
      return candidate;
    }
  }

  return withProductSlugSuffix(base, Date.now().toString(36).slice(-5));
}

function formToRow(
  values: ProductFormValues,
  slug: string,
): {
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  category: string | null;
  brand: string | null;
  tags: string[];
  cover_image_url: string | null;
  price_amount: number;
  compare_at_price_amount: number | null;
  cost_price_amount: number | null;
  sku: string | null;
  barcode: string | null;
  inventory_quantity: number;
  track_inventory: boolean;
  low_stock_threshold: number;
  status: ProductStatus;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  images: Json;
  variants: Json;
  metadata: Json;
} {
  const images = values.images.map((img, index) => ({
    ...img,
    position: index,
  }));
  const cover = resolveCoverImage(images, values.coverImageUrl);

  let publishedAt = values.publishedAt;
  if (values.status === "active" && !publishedAt) {
    publishedAt = new Date().toISOString();
  }
  if (values.status === "draft") {
    publishedAt = values.publishedAt;
  }

  return {
    name: values.name.trim(),
    slug,
    short_description: values.shortDescription.trim() || null,
    description:
      values.description.trim() || values.shortDescription.trim() || null,
    category: values.category.trim() || null,
    brand: values.brand.trim() || null,
    tags: values.tags.map((t) => t.trim()).filter(Boolean),
    cover_image_url: cover,
    price_amount: Math.max(0, Math.round(values.priceAmount)),
    compare_at_price_amount:
      values.compareAtPriceAmount == null
        ? null
        : Math.max(0, Math.round(values.compareAtPriceAmount)),
    cost_price_amount:
      values.costPriceAmount == null
        ? null
        : Math.max(0, Math.round(values.costPriceAmount)),
    sku: values.sku.trim() || null,
    barcode: values.barcode.trim() || null,
    inventory_quantity: Math.max(0, Math.round(values.inventoryQuantity)),
    track_inventory: values.trackInventory,
    low_stock_threshold: Math.max(0, Math.round(values.lowStockThreshold)),
    status: values.status,
    seo_title: values.seoTitle.trim() || null,
    seo_description: values.seoDescription.trim() || null,
    published_at: publishedAt,
    images: serializeProductImages(images),
    variants: values.variants as unknown as Json,
    metadata: buildProductMetadata(values),
  };
}

function revalidateProducts() {
  revalidatePath("/dashboard/products");
  revalidatePath("/[locale]/dashboard/products", "page");
}

export async function createProductAction(
  values: ProductFormValues,
): Promise<ProductActionResult<{ id: string }>> {
  const validation = validateProductForm({
    ...values,
    slug: ensureSlug(values),
  });
  if (!validation.ok) {
    return { success: false, error: validation.error };
  }

  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const slug = await resolveUniqueProductSlug(
    ctx.supabase,
    ctx.store.id,
    ensureSlug(values),
  );

  if (!slug) {
    return { success: false, error: "slug_invalid" };
  }

  const row = formToRow(values, slug);

  const { data, error } = await ctx.supabase
    .from("products")
    .insert({ ...row, store_id: ctx.store.id })
    .select("id")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "create_failed" };
  }

  revalidateProducts();
  return { success: true, data: { id: data.id } };
}

export async function updateProductAction(
  productId: string,
  values: ProductFormValues,
): Promise<ProductActionResult<{ id: string }>> {
  const validation = validateProductForm({
    ...values,
    slug: ensureSlug(values),
  });
  if (!validation.ok) {
    return { success: false, error: validation.error };
  }

  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const slug = await resolveUniqueProductSlug(
    ctx.supabase,
    ctx.store.id,
    ensureSlug(values),
    productId,
  );

  if (!slug) {
    return { success: false, error: "slug_invalid" };
  }

  const row = formToRow(values, slug);

  const { data, error } = await ctx.supabase
    .from("products")
    .update(row)
    .eq("id", productId)
    .eq("store_id", ctx.store.id)
    .select("id")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "update_failed" };
  }

  revalidateProducts();
  revalidatePath(`/dashboard/products/${productId}`);
  return { success: true, data: { id: data.id } };
}

export async function deleteProductAction(
  productId: string,
): Promise<ProductActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { error } = await ctx.supabase
    .from("products")
    .delete()
    .eq("id", productId)
    .eq("store_id", ctx.store.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidateProducts();
  return { success: true, data: undefined };
}

export async function archiveProductAction(
  productId: string,
): Promise<ProductActionResult> {
  const result = await setProductsStatusAction([productId], "archived");
  if (!result.success) {
    return result;
  }
  return { success: true, data: undefined };
}

export async function duplicateProductAction(
  productId: string,
): Promise<ProductActionResult<{ id: string }>> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { data: source, error: loadError } = await ctx.supabase
    .from("products")
    .select("*")
    .eq("id", productId)
    .eq("store_id", ctx.store.id)
    .maybeSingle();

  if (loadError || !source) {
    return { success: false, error: loadError?.message ?? "not_found" };
  }

  const slug = await resolveUniqueProductSlug(
    ctx.supabase,
    ctx.store.id,
    `${source.slug}-copy`,
  );

  if (!slug) {
    return { success: false, error: "slug_invalid" };
  }

  const { data, error } = await ctx.supabase
    .from("products")
    .insert({
      store_id: ctx.store.id,
      name: `${source.name} (copy)`,
      slug,
      short_description: source.short_description,
      description: source.description,
      brand: source.brand,
      category: source.category,
      tags: source.tags,
      cover_image_url: source.cover_image_url,
      price_amount: source.price_amount,
      compare_at_price_amount: source.compare_at_price_amount,
      cost_price_amount: source.cost_price_amount,
      sku: source.sku ? `${source.sku}-COPY` : null,
      barcode: null,
      inventory_quantity: source.inventory_quantity,
      track_inventory: source.track_inventory,
      low_stock_threshold: source.low_stock_threshold,
      status: "draft",
      seo_title: source.seo_title,
      seo_description: source.seo_description,
      published_at: null,
      images: source.images,
      variants: source.variants,
      metadata: source.metadata,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "duplicate_failed" };
  }

  revalidateProducts();
  return { success: true, data: { id: data.id } };
}

export async function setProductsStatusAction(
  productIds: string[],
  status: ProductStatus,
): Promise<ProductActionResult<{ count: number }>> {
  if (productIds.length === 0) {
    return { success: false, error: "no_selection" };
  }

  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const payload: {
    status: ProductStatus;
    published_at?: string | null;
  } = { status };

  if (status === "active") {
    payload.published_at = new Date().toISOString();
  }

  const { data, error } = await ctx.supabase
    .from("products")
    .update(payload)
    .eq("store_id", ctx.store.id)
    .in("id", productIds)
    .select("id");

  if (error) {
    return { success: false, error: error.message };
  }

  revalidateProducts();
  return { success: true, data: { count: data?.length ?? 0 } };
}

export async function deleteProductsAction(
  productIds: string[],
): Promise<ProductActionResult<{ count: number }>> {
  if (productIds.length === 0) {
    return { success: false, error: "no_selection" };
  }

  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { data, error } = await ctx.supabase
    .from("products")
    .delete()
    .eq("store_id", ctx.store.id)
    .in("id", productIds)
    .select("id");

  if (error) {
    return { success: false, error: error.message };
  }

  revalidateProducts();
  return { success: true, data: { count: data?.length ?? 0 } };
}
