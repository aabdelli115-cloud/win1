import "server-only";

import { redirect as nextRedirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { withLocalePath } from "@/shared/i18n/pathname";
import type { Locale } from "@/shared/i18n/config";

/** Locale-aware redirect for Server Components, layouts, and Server Actions. */
export async function localeRedirect(pathname: string): Promise<never> {
  const locale = (await getLocale()) as Locale;
  nextRedirect(withLocalePath(pathname, locale));
}
