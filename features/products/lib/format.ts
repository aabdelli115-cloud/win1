import { PRODUCT_CURRENCY_LABEL } from "@/features/products/lib/constants";

export function formatDzd(amount: number, locale = "ar-DZ"): string {
  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(Math.max(0, Math.round(amount)));

  return `${formatted} ${PRODUCT_CURRENCY_LABEL}`;
}

export function calcProfit(
  price: number,
  cost: number | null | undefined,
): number | null {
  if (cost == null || Number.isNaN(cost)) return null;
  return price - cost;
}

export function calcMarginPercent(
  price: number,
  cost: number | null | undefined,
): number | null {
  if (cost == null || price <= 0) return null;
  return Math.round(((price - cost) / price) * 100);
}

export function formatProductDate(iso: string, locale = "ar"): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function parseAmountInput(value: string): number {
  const cleaned = value.replace(/[^\d]/g, "");
  if (!cleaned) return 0;
  return Math.max(0, Number.parseInt(cleaned, 10));
}
