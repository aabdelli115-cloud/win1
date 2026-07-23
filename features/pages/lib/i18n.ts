import type { useTranslations } from "next-intl";

type PagesTranslator = ReturnType<typeof useTranslations<"pages">>;
type PagesMessageKey = Parameters<PagesTranslator>[0];

/** Resolve dynamic registry keys against the pages namespace. */
export function translatePagesKey(t: PagesTranslator, key: string): string {
  return t(key as PagesMessageKey);
}
