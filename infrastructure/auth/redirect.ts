import { ROLE_DEFAULT_REDIRECT } from "@/infrastructure/auth/constants";
import { sanitizeRedirectPath } from "@/shared/lib/safe-redirect";

/** Resolves where to send the user after a successful authentication. */
export function resolvePostAuthDestination(
  redirectTo?: string | null,
): string {
  return sanitizeRedirectPath(redirectTo) ?? ROLE_DEFAULT_REDIRECT.merchant;
}
