import type { useTranslations } from "next-intl";

type IntegrationsTranslator = ReturnType<typeof useTranslations<"integrations">>;

const ERROR_KEYS = [
  "auth_required",
  "store_not_found",
  "not_found",
  "validation_failed",
  "save_failed",
  "delete_failed",
  "test_failed",
  "sync_failed",
  "encryption_unavailable",
] as const;

export function translateIntegrationError(
  t: IntegrationsTranslator,
  error?: string,
): string {
  if (error && ERROR_KEYS.includes(error as (typeof ERROR_KEYS)[number])) {
    return t(`errors.${error as (typeof ERROR_KEYS)[number]}`);
  }
  return t("errors.save_failed");
}
