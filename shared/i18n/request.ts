import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { messageNamespaces, type Locale } from "./config";
import { routing } from "./routing";
import "./types";

async function loadMessages(locale: Locale) {
  const entries = await Promise.all(
    messageNamespaces.map(async (namespace) => {
      const module = await import(`../../messages/${locale}/${namespace}.json`);
      return [namespace, module.default] as const;
    }),
  );

  return Object.fromEntries(entries);
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: await loadMessages(locale),
  };
});
