"use server";

import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import {
  ONBOARDING_ROUTE,
  ROLE_DEFAULT_REDIRECT,
} from "@/infrastructure/auth/constants";
import { createSupabaseAuthService } from "@/infrastructure/auth/supabase-auth-service";
import type { AuthErrorCode } from "@/infrastructure/auth/types";
import { localeRedirect } from "@/shared/i18n/server-redirect";
import { buildOAuthCallbackUrl } from "@/shared/config/app-url";
import { isSupabaseConfigured } from "@/shared/config/env";
import { sanitizeRedirectPath } from "@/shared/lib/safe-redirect";

export type AuthActionState = {
  errorCode?: AuthErrorCode;
  message?: string;
  needsEmailConfirmation?: boolean;
};

function invalidState(
  errorCode: AuthErrorCode,
  message: string,
  needsEmailConfirmation = false,
): AuthActionState {
  return { errorCode, message, needsEmailConfirmation };
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return invalidState("NOT_CONFIGURED", "Supabase is not configured.");
  }

  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const redirectTo = sanitizeRedirectPath(String(formData.get("redirectTo") ?? ""));

  const supabase = await createSupabaseServerClient();
  const auth = createSupabaseAuthService(supabase);
  const result = await auth.signInWithPassword({ email, password });

  if (!result.success) {
    return invalidState(result.error.code, result.error.message);
  }

  const destination =
    redirectTo ?? ROLE_DEFAULT_REDIRECT[result.session.user.role];

  await localeRedirect(destination);
  return null as never;
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return invalidState("NOT_CONFIGURED", "Supabase is not configured.");
  }

  const fullName = String(formData.get("name") ?? "");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const supabase = await createSupabaseServerClient();
  const auth = createSupabaseAuthService(supabase);
  const result = await auth.signUp({ email, password, fullName });

  if (!result.success) {
    if (result.error.code === "EMAIL_NOT_CONFIRMED") {
      return invalidState(
        result.error.code,
        result.error.message,
        true,
      );
    }

    return invalidState(result.error.code, result.error.message);
  }

  await localeRedirect(ONBOARDING_ROUTE);
  return null as never;
}

export async function signOutAction(): Promise<void> {
  if (!isSupabaseConfigured()) {
    await localeRedirect("/login");
    return;
  }

  const supabase = await createSupabaseServerClient();
  const auth = createSupabaseAuthService(supabase);
  await auth.signOut();
  await localeRedirect("/login");
}

/** Starts Google OAuth on the server so PKCE cookies match the callback route. */
export async function getGoogleOAuthUrlAction(
  next?: string,
): Promise<{ url?: string; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createSupabaseServerClient();
  const safeNext = sanitizeRedirectPath(next);

  if (safeNext) {
    const cookieStore = await cookies();
    cookieStore.set("auth_redirect", safeNext, {
      path: "/",
      maxAge: 600,
      httpOnly: true,
      sameSite: "lax",
    });
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: buildOAuthCallbackUrl(),
      queryParams: {
        access_type: "offline",
        prompt: "select_account",
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (!data.url) {
    return { error: "Failed to start Google sign in." };
  }

  return { url: data.url };
}
