import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseServerEnv } from "@/shared/config/env";
import type { Database } from "@/infrastructure/supabase/database.types";

/**
 * Admin Supabase client using the service role key.
 * Server-only — bypasses Row Level Security. Never import in client code.
 */
export function createSupabaseAdminClient(): SupabaseClient<Database> {
  const { url, serviceRoleKey } = getSupabaseServerEnv();

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
