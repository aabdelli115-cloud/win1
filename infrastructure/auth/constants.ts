import type { UserRole } from "@/infrastructure/auth/types";

/** Post-signup destination — AI onboarding experience. */
export const ONBOARDING_ROUTE = "/onboarding";

/** Routes that require an authenticated session. */
export const PROTECTED_ROUTES = [
  "/dashboard",
  "/admin",
  "/onboarding",
] as const;

/** Routes only accessible to guests (redirect if already signed in). */
export const AUTH_ROUTES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
] as const;

/** Role → allowed route prefixes. Used by route guards in Phase 1. */
export const ROLE_ROUTE_ACCESS: Record<UserRole, readonly string[]> = {
  admin: ["/admin"],
  merchant: ["/dashboard", "/onboarding"],
  staff: ["/dashboard", "/onboarding"],
  customer: ["/account"],
} as const;

/** Default redirect after sign-in per role. */
export const ROLE_DEFAULT_REDIRECT: Record<UserRole, string> = {
  admin: "/admin",
  merchant: "/dashboard",
  staff: "/dashboard",
  customer: "/account",
} as const;

export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function isRoleAllowedForPath(role: UserRole, pathname: string): boolean {
  const allowedPrefixes = ROLE_ROUTE_ACCESS[role];
  return allowedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
