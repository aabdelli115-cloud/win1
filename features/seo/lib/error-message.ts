import type { useTranslations } from "next-intl";

type SeoTranslator = ReturnType<typeof useTranslations<"seo">>;

export function seoErrorMessage(t: SeoTranslator, code: string): string {
  const key = `errors.${code}` as Parameters<SeoTranslator>[0];
  const translated = t(key);
  if (translated === key) {
    return t("errors.generic");
  }
  return translated;
}
