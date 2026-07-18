import "server-only";

import type { User } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseAdminClient } from "@/infrastructure/supabase/admin";
import type { Database } from "@/infrastructure/supabase/database.types";
import { isSupabaseAdminConfigured } from "@/shared/config/env";

const DEFAULT_STORE_NAME = "My Store";

export function getUserFullName(user: User): string | null {
  const metadata = user.user_metadata ?? {};
  const candidates = [metadata.full_name, metadata.name];

  for (const value of candidates) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return null;
}

async function waitForProfile(
  supabase: SupabaseClient<Database>,
  userId: string,
  attempts = 5,
): Promise<boolean> {
  for (let i = 0; i < attempts; i += 1) {
    const { data } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", userId)
      .maybeSingle();

    if (data) {
      return true;
    }

    await new Promise((resolve) => setTimeout(resolve, 150));
  }

  return false;
}

/** Ensures a profile row exists — fallback when the DB trigger has not run yet. */
async function ensureUserProfile(user: User): Promise<void> {
  if (!user.email || !isSupabaseAdminConfigured()) {
    return;
  }

  const admin = createSupabaseAdminClient();
  const { data: existing } = await admin
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (existing) {
    return;
  }

  const fullName = getUserFullName(user);

  await admin.from("profiles").insert({
    id: user.id,
    email: user.email.toLowerCase(),
    full_name: fullName,
    role: "merchant",
  });
}

async function generateUniqueSlug(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<string> {
  const base = `store-${userId.replace(/-/g, "").slice(0, 8)}`;
  let slug = base;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const { data } = await supabase
      .from("stores")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (!data) {
      return slug;
    }

    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }

  return `${base}-${Date.now().toString(36)}`;
}

/** Creates a draft store with the default theme when the merchant has none. */
async function ensureDefaultStore(
  supabase: SupabaseClient<Database>,
  userId: string,
  fullName?: string | null,
): Promise<void> {
  const { data: existing } = await supabase
    .from("stores")
    .select("id")
    .eq("owner_id", userId)
    .limit(1)
    .maybeSingle();

  if (existing) {
    return;
  }

  const slug = await generateUniqueSlug(supabase, userId);
  const trimmedName = fullName?.trim();
  const name = trimmedName ? trimmedName : DEFAULT_STORE_NAME;

  const { error } = await supabase.from("stores").insert({
    owner_id: userId,
    name,
    slug,
    theme: "default",
    status: "draft",
  });

  if (error) {
    throw new Error(`Failed to create default store: ${error.message}`);
  }
}

/** Ensures profile + draft store exist for a newly authenticated merchant. */
export async function bootstrapMerchantAccount(
  supabase: SupabaseClient<Database>,
  user: User,
): Promise<void> {
  await ensureUserProfile(user);
  await waitForProfile(supabase, user.id);
  await ensureDefaultStore(supabase, user.id, getUserFullName(user));
}
