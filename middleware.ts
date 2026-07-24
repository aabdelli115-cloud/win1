import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import {
  isAuthRoute,
  isProtectedRoute,
  isRoleAllowedForPath,
} from "@/infrastructure/auth/constants";
import type { UserRole } from "@/infrastructure/auth/types";
import { updateSession } from "@/infrastructure/supabase/middleware";
import { routing } from "@/shared/i18n/routing";
import {
  stripLocaleFromPathname,
  withLocalePath,
} from "@/shared/i18n/pathname";
import { isSupabaseConfigured } from "@/shared/config/env";
import { copyResponseCookies } from "@/shared/lib/response-cookies";

const intlMiddleware = createIntlMiddleware(routing);

export async function middleware(request: NextRequest) {
  const { pathname: pathWithoutLocale, locale } = stripLocaleFromPathname(
    request.nextUrl.pathname,
  );

  if (!isSupabaseConfigured()) {
    return intlMiddleware(request);
  }

  const { supabase, response: supabaseResponse } = await updateSession(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtectedRoute(pathWithoutLocale) && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = withLocalePath("/login", locale);
    loginUrl.searchParams.set("redirectTo", request.nextUrl.pathname);

    return copyResponseCookies(supabaseResponse, NextResponse.redirect(loginUrl));
  }

  if (user && isProtectedRoute(pathWithoutLocale)) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    const role = profile?.role as UserRole | undefined;

    if (!role || !isRoleAllowedForPath(role, pathWithoutLocale)) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = withLocalePath(
        role === "admin" ? "/admin" : "/dashboard",
        locale,
      );
      redirectUrl.search = "";

      return copyResponseCookies(supabaseResponse, NextResponse.redirect(redirectUrl));
    }
  }

  if (isAuthRoute(pathWithoutLocale) && user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = withLocalePath(
      profile?.role === "admin" ? "/admin" : "/dashboard",
      locale,
    );
    redirectUrl.search = "";

    return copyResponseCookies(supabaseResponse, NextResponse.redirect(redirectUrl));
  }

  const intlResponse = intlMiddleware(request);
  return copyResponseCookies(supabaseResponse, intlResponse);
}

export const config = {
  matcher: ["/((?!api|auth|_next|_vercel|.*\\..*).*)"],
};
