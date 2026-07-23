export const locales = ["ar", "fr", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ar";

export const localeLabels: Record<Locale, string> = {
  ar: "العربية",
  fr: "Français",
  en: "English",
};

export const localeDirection: Record<Locale, "rtl" | "ltr"> = {
  ar: "rtl",
  fr: "ltr",
  en: "ltr",
};

export function isRtlLocale(locale: Locale): boolean {
  return localeDirection[locale] === "rtl";
}

export function getDirection(locale: Locale): "rtl" | "ltr" {
  return localeDirection[locale];
}

/** Namespaces loaded per locale — add new files here when expanding translations */
export const messageNamespaces = [
  "common",
  "metadata",
  "nav",
  "footer",
  "landing",
  "pricing",
  "features",
  "contact",
  "auth",
  "dashboard",
  "onboarding",
  "products",
  "orders",
  "storefront",
  "settingsStore",
  "integrations",
  "seo",
  "themeBuilder",
  "apps",
  "pages",
  "admin",
  "notFound",
] as const;

export type MessageNamespace = (typeof messageNamespaces)[number];
