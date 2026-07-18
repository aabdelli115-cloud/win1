import { type NextRequest, NextResponse } from "next/server";
import {
  createSupabaseRouteHandlerClient,
  withAuthCookies,
} from "@/infrastructure/supabase/route-handler";
import { resolvePostAuthDestination } from "@/infrastructure/auth/redirect";
import { sanitizeRedirectPath } from "@/shared/lib/safe-redirect";

function loginErrorRedirect(origin: string, reason: string): NextResponse {
  const url = new URL("/login", origin);
  url.searchParams.set("error", "auth_callback_error");
  url.searchParams.set("reason", reason);
  return NextResponse.redirect(url);
}

/**
 * OAuth callback — Supabase SSR route-handler pattern:
 * read PKCE from request cookies, write session to response cookies,
 * then redirect.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const nextFromCookie = request.cookies.get("auth_redirect")?.value ?? null;
  const next = sanitizeRedirectPath(searchParams.get("next") ?? nextFromCookie);
  const oauthError = searchParams.get("error");
  const oauthErrorDescription = searchParams.get("error_description");

  if (oauthError) {
    return loginErrorRedirect(
      origin,
      oauthErrorDescription ?? oauthError,
    );
  }

  if (!code) {
    return loginErrorRedirect(origin, "missing_code");
  }

  const cookieResponse = NextResponse.next();
  const supabase = createSupabaseRouteHandlerClient(request, cookieResponse);

  const { error: exchangeError } =
    await supabase.auth.exchangeCodeForSession(code);

  if (exchangeError) {
    return loginErrorRedirect(origin, exchangeError.message);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return loginErrorRedirect(origin, "no_user");
  }

  const destination = resolvePostAuthDestination(next);

  const redirectResponse = NextResponse.redirect(new URL(destination, origin));
  redirectResponse.cookies.delete("auth_redirect");
  return withAuthCookies(cookieResponse, redirectResponse);
}
