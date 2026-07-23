import type { useTranslations } from "next-intl";

type Translate = ReturnType<typeof useTranslations<"settingsStore">>;

export function storeSettingsErrorMessage(t: Translate, code: string): string {
  const key = `errors.${code}` as Parameters<Translate>[0];
  if (t.has(key)) {
    return t(key);
  }
  return t("errors.generic");
}
