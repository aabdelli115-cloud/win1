export { formatDzd } from "@/features/products/lib/format";

export function formatOrderDate(iso: string, locale = "ar"): string {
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

export function formatOrderTime(iso: string, locale = "ar"): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso.slice(11, 16);
  }
}

export function formatOrderDateTime(iso: string, locale = "ar"): string {
  return `${formatOrderDate(iso, locale)} · ${formatOrderTime(iso, locale)}`;
}
