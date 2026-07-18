import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "@/shared/config/env";
import type { Database } from "@/infrastructure/supabase/database.types";

type UpdateSessionResult = {
  supabase: SupabaseClient<Database>;
  response: NextResponse;
};

/**
 * Creates a Supabase client bound to the incoming request and refreshes the
 * auth session if needed. Wire this into middleware when auth is implemented.
 *
 * @example
 * // middleware.ts (Phase 1 — not active yet)
 * const { response } = await updateSession(request);
 * return response;
 */
export async function updateSession(
  request: NextRequest,
): Promise<UpdateSessionResult> {
  const { url, anonKey } = getSupabasePublicEnv();

  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  // Refresh session — required so Server Components receive a valid token.
  await supabase.auth.getUser();

  return { supabase, response };
}
