/**
 * Environment variable helpers for Supabase integration.
 * Values are read at runtime — never commit secrets to the repo.
 */

const SUPABASE_PUBLIC_KEYS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
] as const;

const SUPABASE_SERVER_KEYS = ["SUPABASE_SERVICE_ROLE_KEY"] as const;

export type SupabasePublicEnv = {
  url: string;
  anonKey: string;
};

export type SupabaseServerEnv = SupabasePublicEnv & {
  serviceRoleKey: string;
};

function readEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value || undefined;
}

/** Direct reads — required so Next.js inlines NEXT_PUBLIC_* in client bundles. */
function readPublicSupabaseEnv(): SupabasePublicEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return null;
  }

  return { url: normalizeSupabaseUrl(url), anonKey };
}

/** Strips accidental REST path suffixes from the project URL. */
function normalizeSupabaseUrl(url: string): string {
  return url
    .replace(/\/rest\/v1\/?$/i, "")
    .replace(/\/+$/, "");
}

/** True when public Supabase env vars are present (safe to call from any environment). */
export function isSupabaseConfigured(): boolean {
  return readPublicSupabaseEnv() !== null;
}

/** True when the service-role key is available (server-only operations). */
export function isSupabaseAdminConfigured(): boolean {
  return isSupabaseConfigured() && Boolean(readEnv("SUPABASE_SERVICE_ROLE_KEY"));
}

/** Returns public Supabase config or throws if not configured. */
export function getSupabasePublicEnv(): SupabasePublicEnv {
  const env = readPublicSupabaseEnv();

  if (!env) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local (see .env.example).",
    );
  }

  return env;
}

/** Returns full server Supabase config including service role key. */
export function getSupabaseServerEnv(): SupabaseServerEnv {
  const publicEnv = getSupabasePublicEnv();
  const serviceRoleKey = readEnv("SUPABASE_SERVICE_ROLE_KEY");

  if (!serviceRoleKey) {
    throw new Error(
      "Supabase admin is not configured. Set SUPABASE_SERVICE_ROLE_KEY in .env.local (server-only, never expose to the client).",
    );
  }

  return { ...publicEnv, serviceRoleKey };
}

export { SUPABASE_PUBLIC_KEYS, SUPABASE_SERVER_KEYS };
