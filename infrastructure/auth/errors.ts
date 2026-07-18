import type { AuthError as SupabaseAuthError } from "@supabase/supabase-js";
import type { AuthError, AuthErrorCode } from "@/infrastructure/auth/types";

export function mapSupabaseAuthError(error: SupabaseAuthError): AuthError {
  const message = error.message ?? "An unexpected error occurred.";
  const code = mapSupabaseErrorCode(error, message);

  return { code, message };
}

function mapSupabaseErrorCode(
  error: SupabaseAuthError,
  message: string,
): AuthErrorCode {
  const normalized = message.toLowerCase();

  if (
    error.status === 400 &&
    (normalized.includes("invalid login credentials") ||
      normalized.includes("invalid email or password"))
  ) {
    return "INVALID_CREDENTIALS";
  }

  if (
    normalized.includes("email not confirmed") ||
    normalized.includes("email confirmation")
  ) {
    return "EMAIL_NOT_CONFIRMED";
  }

  if (
    normalized.includes("user already registered") ||
    normalized.includes("already been registered")
  ) {
    return "USER_ALREADY_EXISTS";
  }

  if (
    normalized.includes("password") &&
    (normalized.includes("weak") ||
      normalized.includes("at least") ||
      normalized.includes("characters"))
  ) {
    return "WEAK_PASSWORD";
  }

  if (
    error.status === 0 ||
    normalized.includes("fetch") ||
    normalized.includes("network")
  ) {
    return "NETWORK_ERROR";
  }

  return "UNKNOWN";
}

export function notConfiguredError(): AuthError {
  return {
    code: "NOT_CONFIGURED",
    message: "Supabase is not configured.",
  };
}
