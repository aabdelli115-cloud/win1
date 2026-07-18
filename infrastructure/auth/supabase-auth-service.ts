import type { SupabaseClient } from "@supabase/supabase-js";
import { getAppUrl } from "@/shared/config/app-url";
import { mapSupabaseAuthError } from "@/infrastructure/auth/errors";
import { mapAuthSession } from "@/infrastructure/auth/mappers";
import type { Database } from "@/infrastructure/supabase/database.types";
import type {
  AuthResult,
  AuthService,
  AuthSession,
  ResetPasswordInput,
  SignInWithPasswordInput,
  SignUpInput,
  UpdatePasswordInput,
} from "@/infrastructure/auth/types";

export function createSupabaseAuthService(
  supabase: SupabaseClient<Database>,
): AuthService {
  return {
    getSession,
    signInWithPassword,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    refreshSession,
  };

  async function getProfile(userId: string) {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    return data;
  }

  async function getSession(): Promise<AuthSession | null> {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error || !session) {
      return null;
    }

    const profile = await getProfile(session.user.id);
    return mapAuthSession(session, profile);
  }

  async function signInWithPassword(
    input: SignInWithPasswordInput,
  ): Promise<AuthResult> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: input.email.trim().toLowerCase(),
      password: input.password,
    });

    if (error || !data.session) {
      return {
        success: false,
        error: error
          ? mapSupabaseAuthError(error)
          : {
              code: "INVALID_CREDENTIALS",
              message: "Sign in failed.",
            },
      };
    }

    const profile = await getProfile(data.session.user.id);

    return {
      success: true,
      session: mapAuthSession(data.session, profile),
    };
  }

  async function signUp(input: SignUpInput): Promise<AuthResult> {
    const appUrl = await getAppUrl();
    const email = input.email.trim().toLowerCase();

    const { data, error } = await supabase.auth.signUp({
      email,
      password: input.password,
      options: {
        data: {
          full_name: input.fullName.trim(),
          role: input.role ?? "merchant",
        },
        emailRedirectTo: `${appUrl}/auth/callback?next=/dashboard`,
      },
    });

    if (error) {
      return { success: false, error: mapSupabaseAuthError(error) };
    }

    if (!data.session) {
      return {
        success: false,
        error: {
          code: "EMAIL_NOT_CONFIRMED",
          message: "Check your email to confirm your account before signing in.",
        },
      };
    }

    const profile = await getProfile(data.session.user.id);

    return {
      success: true,
      session: mapAuthSession(data.session, profile),
    };
  }

  async function signOut(): Promise<void> {
    await supabase.auth.signOut();
  }

  async function resetPassword(input: ResetPasswordInput) {
    const appUrl = await getAppUrl();
    const { error } = await supabase.auth.resetPasswordForEmail(
      input.email.trim().toLowerCase(),
      { redirectTo: `${appUrl}/auth/callback?next=/login` },
    );

    if (error) {
      return { success: false, error: mapSupabaseAuthError(error) };
    }

    return { success: true };
  }

  async function updatePassword(input: UpdatePasswordInput) {
    const { error } = await supabase.auth.updateUser({
      password: input.password,
    });

    if (error) {
      return { success: false, error: mapSupabaseAuthError(error) };
    }

    return { success: true };
  }

  async function refreshSession(): Promise<AuthSession | null> {
    const {
      data: { session },
      error,
    } = await supabase.auth.refreshSession();

    if (error || !session) {
      return null;
    }

    const profile = await getProfile(session.user.id);
    return mapAuthSession(session, profile);
  }
}
