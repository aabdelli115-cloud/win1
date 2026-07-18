import type { useTranslations } from "next-intl";

type OrdersT = ReturnType<typeof useTranslations<"orders">>;

const ERROR_CODES = [
  "auth_required",
  "store_not_found",
  "not_found",
  "update_failed",
  "delete_failed",
  "unknown",
] as const;

type ErrorCode = (typeof ERROR_CODES)[number];

function isErrorCode(value: string): value is ErrorCode {
  return (ERROR_CODES as readonly string[]).includes(value);
}

export function orderErrorMessage(t: OrdersT, error: string): string {
  if (isErrorCode(error)) {
    return t(`errors.${error}`);
  }
  return t("errors.unknown");
}
