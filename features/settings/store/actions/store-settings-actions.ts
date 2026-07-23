"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { parseStoreSettingsForm } from "@/features/settings/store/lib/schema";
import type {
  StoreSettingsActionResult,
  StoreSettingsFormValues,
} from "@/features/settings/store/lib/types";

type OwnedStoreContext =
  | {
      supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
      store: NonNullable<Awaited<ReturnType<typeof getMerchantStore>>>;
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

  return { supabase, store };
}

function revalidateStoreSettings() {
  revalidatePath("/dashboard/settings/store");
  revalidatePath("/[locale]/dashboard/settings/store", "page");
}

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

async function isSlugAvailable(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  slug: string,
  storeId: string,
): Promise<boolean> {
  const { data } = await supabase
    .from("stores")
    .select("id")
    .eq("slug", slug)
    .neq("id", storeId)
    .maybeSingle();

  return !data;
}

function formToStoreRow(values: StoreSettingsFormValues) {
  return {
    name: values.name.trim(),
    slug: values.slug.trim(),
    description: emptyToNull(values.description),
    logo_url: emptyToNull(values.logoUrl),
    contact_email: emptyToNull(values.contactEmail),
    contact_phone: emptyToNull(values.contactPhone),
    currency: values.currency,
    timezone: values.timezone,
    address: emptyToNull(values.businessAddress),
  };
}

function formToSettingsRow(storeId: string, values: StoreSettingsFormValues) {
  return {
    store_id: storeId,
    favicon_url: emptyToNull(values.faviconUrl),
    cover_image_url: emptyToNull(values.coverImageUrl),
    language: values.language,
    date_format: values.dateFormat,
    company_name: emptyToNull(values.companyName),
    tax_number: emptyToNull(values.taxNumber),
    business_address: emptyToNull(values.businessAddress),
    country: values.country,
    city: emptyToNull(values.city),
    postal_code: emptyToNull(values.postalCode),
    facebook_url: emptyToNull(values.facebookUrl),
    instagram_url: emptyToNull(values.instagramUrl),
    tiktok_url: emptyToNull(values.tiktokUrl),
    youtube_url: emptyToNull(values.youtubeUrl),
    whatsapp_url: emptyToNull(values.whatsappUrl),
    meta_title: emptyToNull(values.metaTitle),
    meta_description: emptyToNull(values.metaDescription),
    default_social_image_url: emptyToNull(values.defaultSocialImageUrl),
  };
}

export async function saveStoreSettingsAction(
  values: StoreSettingsFormValues,
): Promise<StoreSettingsActionResult> {
  const parsed = parseStoreSettingsForm(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error,
      fieldErrors: parsed.fieldErrors,
    };
  }

  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { supabase, store } = ctx;
  const data = parsed.data;

  const slugAvailable = await isSlugAvailable(supabase, data.slug, store.id);
  if (!slugAvailable) {
    return {
      success: false,
      error: "slug_taken",
      fieldErrors: { slug: "slug_taken" },
    };
  }

  const { error: storeError } = await supabase
    .from("stores")
    .update(formToStoreRow(data))
    .eq("id", store.id);

  if (storeError) {
    if (storeError.code === "23505") {
      return {
        success: false,
        error: "slug_taken",
        fieldErrors: { slug: "slug_taken" },
      };
    }
    return { success: false, error: "save_failed" };
  }

  const { error: settingsError } = await supabase
    .from("store_settings")
    .upsert(formToSettingsRow(store.id, data), { onConflict: "store_id" });

  if (settingsError) {
    return { success: false, error: "save_failed" };
  }

  revalidateStoreSettings();
  return { success: true };
}
