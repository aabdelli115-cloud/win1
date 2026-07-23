"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { keywordsFromString } from "@/features/seo/lib/helpers";
import { parsePageSeoForm } from "@/features/seo/lib/schema";
import type { PageSeoType, SeoActionResult } from "@/features/seo/lib/types";

type PageSeoInput = {
  pageType: PageSeoType;
  entityId?: string | null;
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImageUrl: string;
  robots: string;
  status?: string;
};

async function getOwnedStore() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const store = await getMerchantStore(supabase, user.id);
  if (!store) return null;

  return { supabase, store };
}

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function savePageSeoAction(input: PageSeoInput): Promise<SeoActionResult> {
  const ctx = await getOwnedStore();
  if (!ctx) return { success: false, error: "auth_required" };

  const parsed = parsePageSeoForm(input);
  if (!parsed.success) {
    return { success: false, error: "validation_failed" };
  }

  const { supabase, store } = ctx;

  if (input.pageType === "landing" && input.entityId) {
    const { error } = await supabase
      .from("products")
      .update({
        seo_title: emptyToNull(input.seoTitle),
        seo_description: emptyToNull(input.seoDescription),
      })
      .eq("id", input.entityId)
      .eq("store_id", store.id);

    if (error) return { success: false, error: error.message };

    await supabase.from("product_seo").upsert(
      {
        product_id: input.entityId,
        title: emptyToNull(input.seoTitle),
        description: emptyToNull(input.seoDescription),
        og_title: emptyToNull(input.ogTitle),
        og_description: emptyToNull(input.ogDescription),
        og_image_url: emptyToNull(input.ogImageUrl),
        canonical_url: emptyToNull(input.canonicalUrl),
        robots: emptyToNull(input.robots),
      },
      { onConflict: "product_id" },
    );
  } else {
    const { error } = await supabase.from("page_seo_entries").upsert(
      {
        store_id: store.id,
        page_type: input.pageType,
        entity_id: input.entityId ?? null,
        slug: input.slug,
        title: input.title,
        seo_title: emptyToNull(input.seoTitle),
        seo_description: emptyToNull(input.seoDescription),
        keywords: keywordsFromString(input.keywords),
        canonical_url: emptyToNull(input.canonicalUrl),
        og_title: emptyToNull(input.ogTitle),
        og_description: emptyToNull(input.ogDescription),
        og_image_url: emptyToNull(input.ogImageUrl),
        twitter_title: emptyToNull(input.twitterTitle),
        twitter_description: emptyToNull(input.twitterDescription),
        twitter_image_url: emptyToNull(input.twitterImageUrl),
        robots: emptyToNull(input.robots),
        status: input.status ?? "published",
      },
      { onConflict: "store_id,page_type,slug" },
    );

    if (error) return { success: false, error: error.message };
  }

  revalidatePath("/dashboard/seo");
  revalidatePath("/[locale]/dashboard/seo", "page");
  return { success: true };
}

export async function updateImageAltAction(input: {
  mediaId: string;
  altText: string;
}): Promise<SeoActionResult> {
  const ctx = await getOwnedStore();
  if (!ctx) return { success: false, error: "auth_required" };

  const { supabase } = ctx;

  const { error } = await supabase
    .from("product_media")
    .update({ alt: input.altText.trim() || null })
    .eq("id", input.mediaId);

  if (error) return { success: false, error: error.message };

  revalidatePath("/dashboard/seo");
  return { success: true };
}
