import { headers } from "next/headers";

/** Sync app URL for OAuth redirectTo — uses NEXT_PUBLIC_APP_URL. */
export function getAppUrlSync(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  return "http://localhost:3000";
}

/** Builds the OAuth callback URL — must match Supabase Redirect URLs exactly (no query params). */
export function buildOAuthCallbackUrl(): string {
  return new URL("/auth/callback", getAppUrlSync()).toString();
}

/** Public app URL for auth redirects — prefers env, falls back to request origin. */
export async function getAppUrl(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const protocol = headerStore.get("x-forwarded-proto") ?? "http";

  if (host) {
    return `${protocol}://${host}`;
  }

  // Last resort — set NEXT_PUBLIC_APP_URL to your actual dev port.
  return "http://localhost:3000";
}
