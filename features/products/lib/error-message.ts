import type { useTranslations } from "next-intl";

type ProductsT = ReturnType<typeof useTranslations<"products">>;

const ERROR_CODES = [
  "auth_required",
  "store_not_found",
  "name_required",
  "slug_invalid",
  "price_invalid",
  "compare_at_invalid",
  "inventory_invalid",
  "images_limit",
  "status_invalid",
  "image_type",
  "image_size",
  "image_missing",
  "image_url_invalid",
  "create_failed",
  "update_failed",
  "duplicate_failed",
  "not_found",
  "no_selection",
  "publish_incomplete",
  "storage_upload_failed",
  "upload_network_error",
  "upload_aborted",
] as const;

type ErrorCode = (typeof ERROR_CODES)[number];

function isErrorCode(value: string): value is ErrorCode {
  return (ERROR_CODES as readonly string[]).includes(value);
}

export function productErrorMessage(t: ProductsT, error: string): string {
  if (isErrorCode(error)) {
    return t(`errors.${error}`);
  }
  return error;
}
