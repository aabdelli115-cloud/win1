import { locales, type Locale } from "@/shared/i18n/config";

/** Removes an optional locale prefix from a pathname. */
export function stripLocaleFromPathname(pathname: string): {
  locale: Locale | null;
  pathname: string;
} {
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) {
    return { locale: null, pathname: "/" };
  }

  const maybeLocale = segments[0];

  if (locales.includes(maybeLocale as Locale)) {
    const rest = segments.slice(1).join("/");
    return {
      locale: maybeLocale as Locale,
      pathname: rest ? `/${rest}` : "/",
    };
  }

  return { locale: null, pathname: pathname.startsWith("/") ? pathname : `/${pathname}` };
}

/** Builds a locale-aware path for redirects in middleware. */
export function withLocalePath(
  pathname: string,
  locale: Locale | null,
): string {
  if (!locale || locale === "ar") {
    return pathname;
  }

  if (pathname === "/") {
    return `/${locale}`;
  }

  return `/${locale}${pathname}`;
}
