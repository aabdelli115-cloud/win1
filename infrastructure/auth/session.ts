import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import type { Database } from "@/infrastructure/supabase/database.types";
import { mapAuthUser } from "@/infrastructure/auth/mappers";
import type { AuthUser } from "@/infrastructure/auth/types";

export async function getCurrentAuthUser(
  supabase?: SupabaseClient<Database>,
): Promise<AuthUser | null> {
  const client = supabase ?? (await createSupabaseServerClient());
  const {
    data: { user },
  } = await client.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await client
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return mapAuthUser(user, profile);
}

export async function requireAuthUser(): Promise<AuthUser> {
  const user = await getCurrentAuthUser();

  if (!user) {
    throw new Error("Authentication required.");
  }

  return user;
}
