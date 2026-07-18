import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "@/shared/config/env";
import type { Database } from "@/infrastructure/supabase/database.types";

/**
 * Browser Supabase client for Client Components.
 * Uses the public anon key — safe to expose in the browser.
 */
export function createSupabaseBrowserClient(): SupabaseClient<Database> {
  const { url, anonKey } = getSupabasePublicEnv();

  return createBrowserClient<Database>(url, anonKey);
}
