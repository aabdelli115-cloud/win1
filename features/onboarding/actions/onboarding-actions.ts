"use server";

import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import {
  isValidStoreSlug,
  slugifyStoreName,
  withSlugSuffix,
} from "@/infrastructure/store/slug";
import { personalityToTheme } from "@/infrastructure/store/personality-theme";
import {
  LOGO_PREFERENCES,
  ONBOARDING_CATEGORIES,
  ONBOARDING_PERSONALITIES,
  ONBOARDING_STEPS,
} from "@/features/onboarding/lib/constants";
import type {
  LogoPreference,
  OnboardingCategory,
  OnboardingPersonality,
} from "@/features/onboarding/lib/constants";

export type OnboardingActionResult =
  | { success: true }
  | { success: false; error: string };

async function getOwnedStore():
  Promise<
    | { supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>; store: NonNullable<Awaited<ReturnType<typeof getMerchantStore>>>; user: { id: string } }
    | { error: string }
  > {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Authentication required." };
  }

  const store = await getMerchantStore(supabase, user.id);

  if (!store) {
    return { error: "Store not found." };
  }

  return { supabase, store, user };
}

async function resolveUniqueSlug(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  name: string,
  storeId: string,
): Promise<string | null> {
  const base = slugifyStoreName(name);

  if (!base) {
    return null;
  }

  const candidates = [base, ...Array.from({ length: 5 }, (_, i) => withSlugSuffix(base, String(i + 2)))];

  for (const candidate of candidates) {
    if (!isValidStoreSlug(candidate)) {
      continue;
    }

    const { data } = await supabase
      .from("stores")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle();

    if (!data || data.id === storeId) {
      return candidate;
    }
  }

  return withSlugSuffix(base, Date.now().toString(36).slice(-4));
}

export async function saveOnboardingCategoryAction(
  category: string,
): Promise<OnboardingActionResult> {
  if (!ONBOARDING_CATEGORIES.includes(category as OnboardingCategory)) {
    return { success: false, error: "Invalid category." };
  }

  const ctx = await getOwnedStore();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { error } = await ctx.supabase
    .from("stores")
    .update({
      category,
      onboarding_step: ONBOARDING_STEPS.category,
    })
    .eq("id", ctx.store.id);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function saveOnboardingNameAction(
  name: string,
): Promise<OnboardingActionResult> {
  const trimmed = name.trim();

  if (trimmed.length < 2) {
    return { success: false, error: "Store name is too short." };
  }

  const ctx = await getOwnedStore();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const slug = await resolveUniqueSlug(ctx.supabase, trimmed, ctx.store.id);

  if (!slug) {
    return { success: false, error: "Could not generate a valid store URL." };
  }

  const { error } = await ctx.supabase
    .from("stores")
    .update({
      name: trimmed,
      slug,
      onboarding_step: ONBOARDING_STEPS.name,
    })
    .eq("id", ctx.store.id);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function saveOnboardingPersonalityAction(
  personality: string,
): Promise<OnboardingActionResult> {
  if (!ONBOARDING_PERSONALITIES.includes(personality as OnboardingPersonality)) {
    return { success: false, error: "Invalid personality." };
  }

  const ctx = await getOwnedStore();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { error } = await ctx.supabase
    .from("stores")
    .update({
      personality,
      theme: personalityToTheme(personality as OnboardingPersonality),
      onboarding_step: ONBOARDING_STEPS.personality,
    })
    .eq("id", ctx.store.id);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function saveOnboardingLogoPreferenceAction(
  preference: string,
): Promise<OnboardingActionResult> {
  if (!LOGO_PREFERENCES.includes(preference as LogoPreference)) {
    return { success: false, error: "Invalid logo preference." };
  }

  const ctx = await getOwnedStore();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { error } = await ctx.supabase
    .from("stores")
    .update({
      logo_preference: preference,
      onboarding_step: ONBOARDING_STEPS.logo,
    })
    .eq("id", ctx.store.id);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function completeOnboardingAction(): Promise<OnboardingActionResult> {
  const ctx = await getOwnedStore();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { store } = ctx;

  if (!store.category || !store.personality || !store.logo_preference) {
    return { success: false, error: "Onboarding is incomplete." };
  }

  const { error } = await ctx.supabase
    .from("stores")
    .update({
      status: "active",
      onboarding_completed: true,
      onboarding_step: ONBOARDING_STEPS.success,
    })
    .eq("id", store.id);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}
