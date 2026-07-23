import type { useTranslations } from "next-intl";

type TranslateFn = ReturnType<typeof useTranslations<"themeBuilder">>;

const ERROR_KEYS: Record<string, string> = {
  auth_required: "errors.authRequired",
  store_not_found: "errors.storeNotFound",
  theme_not_found: "errors.themeNotFound",
  save_failed: "errors.saveFailed",
  delete_failed: "errors.deleteFailed",
  activate_failed: "errors.activateFailed",
  duplicate_failed: "errors.duplicateFailed",
  import_failed: "errors.importFailed",
  export_failed: "errors.exportFailed",
  invalid_config: "errors.invalidConfig",
  css_too_long: "errors.cssTooLong",
  css_unsafe: "errors.cssUnsafe",
  js_too_long: "errors.jsTooLong",
  js_unsafe: "errors.jsUnsafe",
  slug_taken: "errors.slugTaken",
  cannot_delete_system: "errors.cannotDeleteSystem",
  cannot_delete_active: "errors.cannotDeleteActive",
  invalid_import: "errors.invalidImport",
};

export function themeErrorMessage(t: TranslateFn, code: string): string {
  const key = ERROR_KEYS[code] ?? "errors.generic";
  return t(key as Parameters<TranslateFn>[0]);
}
