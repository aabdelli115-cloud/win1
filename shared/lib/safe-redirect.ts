/** Validates an internal app path safe for post-auth redirects. */
export function sanitizeRedirectPath(
  path: string | null | undefined,
): string | null {
  if (path && path.startsWith("/") && !path.startsWith("//")) {
    return path;
  }

  return null;
}
