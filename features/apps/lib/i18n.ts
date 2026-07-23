import type { useTranslations } from "next-intl";

type AppsTranslator = ReturnType<typeof useTranslations<"apps">>;

const ERROR_KEYS = [
  "auth_required",
  "store_not_found",
  "app_not_found",
  "already_installed",
  "install_failed",
  "not_found",
  "update_failed",
  "no_update",
  "already_latest",
  "no_rollback",
  "rollback_failed",
  "validation_failed",
  "save_failed",
  "delete_failed",
  "not_installed",
  "already_registered",
  "developer_required",
  "publish_failed",
] as const;

export function translateAppError(t: AppsTranslator, error?: string): string {
  if (error && ERROR_KEYS.includes(error as (typeof ERROR_KEYS)[number])) {
    return t(`errors.${error as (typeof ERROR_KEYS)[number]}`);
  }
  return t("errors.save_failed");
}
