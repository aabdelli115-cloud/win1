"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { keywordsFromString } from "@/features/seo/lib/helpers";
import { parseGlobalSeoForm } from "@/features/seo/lib/schema";
import type { GlobalSeoFormValues, SeoActionResult } from "@/features/seo/lib/types";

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

  if (!user) return { error: "auth_required" };

  const store = await getMerchantStore(supabase, user.id);
  if (!store) return { error: "store_not_found" };

  return { supabase, store };
}

function revalidateSeoPaths() {
  revalidatePath("/dashboard/seo");
  revalidatePath("/[locale]/dashboard/seo", "page");
}

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function saveGlobalSeoAction(
  values: GlobalSeoFormValues,
): Promise<SeoActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const parsed = parseGlobalSeoForm(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string") fieldErrors[key] = issue.message;
    }
    return { success: false, error: "validation_failed", fieldErrors };
  }

  const { supabase, store } = ctx;
  const v = parsed.data;

  const { error: settingsError } = await supabase
    .from("store_settings")
    .upsert(
      {
        store_id: store.id,
        meta_title: emptyToNull(v.storeTitle),
        meta_description: emptyToNull(v.storeDescription),
        default_social_image_url: emptyToNull(v.defaultOgImageUrl),
        favicon_url: emptyToNull(v.faviconUrl),
        language: v.language,
      },
      { onConflict: "store_id" },
    );

  if (settingsError) {
    return { success: false, error: settingsError.message };
  }

  const { error: seoError } = await supabase.from("store_seo").upsert(
    {
      store_id: store.id,
      canonical_domain: emptyToNull(v.canonicalDomain),
      default_keywords: keywordsFromString(v.defaultKeywords),
      brand_name: emptyToNull(v.brandName),
      robots_txt: emptyToNull(v.robotsTxt),
      robots_rules: v.robotsRules,
      sitemap_config: v.sitemapConfig,
      structured_data: v.structuredData,
      search_console_verification_token: emptyToNull(
        v.searchConsoleVerificationToken,
      ),
      twitter_site: emptyToNull(v.twitterSite),
      default_twitter_card: v.defaultTwitterCard,
    },
    { onConflict: "store_id" },
  );

  if (seoError) {
    return { success: false, error: seoError.message };
  }

  revalidateSeoPaths();
  return { success: true };
}

export async function runSeoScanAction(): Promise<SeoActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { supabase, store } = ctx;

  const { error } = await supabase
    .from("store_seo")
    .update({
      last_scan_at: new Date().toISOString(),
    })
    .eq("store_id", store.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidateSeoPaths();
  return { success: true };
}
