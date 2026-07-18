import { createServerClient } from "@supabase/ssr";

import type { NextRequest, NextResponse } from "next/server";

import type { SupabaseClient } from "@supabase/supabase-js";

import { getSupabasePublicEnv } from "@/shared/config/env";

import type { Database } from "@/infrastructure/supabase/database.types";

import { copyResponseCookies } from "@/shared/lib/response-cookies";



/**

 * Supabase client for Route Handlers — reads cookies from the request and

 * writes session cookies onto the outgoing NextResponse (required for OAuth

 * code exchange to persist the session).

 */

export function createSupabaseRouteHandlerClient(

  request: NextRequest,

  response: NextResponse,

): SupabaseClient<Database> {

  const { url, anonKey } = getSupabasePublicEnv();



  return createServerClient<Database>(url, anonKey, {

    cookies: {

      getAll() {

        return request.cookies.getAll();

      },

      setAll(cookiesToSet) {

        cookiesToSet.forEach(({ name, value, options }) => {

          request.cookies.set(name, value);

          response.cookies.set(name, value, options);

        });

      },

    },

  });

}



/** Copies auth cookies set during exchange onto the final redirect response. */

export function withAuthCookies(

  source: NextResponse,

  target: NextResponse,

): NextResponse {

  return copyResponseCookies(source, target);

}

