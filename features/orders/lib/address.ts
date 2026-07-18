import type { Json } from "@/infrastructure/supabase/database.types";
import type { ShippingAddress } from "@/features/orders/lib/types";

export function parseShippingAddress(raw: Json): ShippingAddress {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }

  const obj = raw as Record<string, unknown>;

  return {
    wilaya: typeof obj.wilaya === "string" ? obj.wilaya : null,
    wilaya_name: typeof obj.wilaya_name === "string" ? obj.wilaya_name : null,
    city: typeof obj.city === "string" ? obj.city : null,
    address:
      typeof obj.address === "string"
        ? obj.address
        : typeof obj.line1 === "string"
          ? obj.line1
          : null,
    line1: typeof obj.line1 === "string" ? obj.line1 : null,
    line2: typeof obj.line2 === "string" ? obj.line2 : null,
  };
}

export function resolveProvince(address: ShippingAddress): string | null {
  if (address.wilaya_name?.trim()) return address.wilaya_name.trim();
  if (address.wilaya?.trim()) return address.wilaya.trim();
  return null;
}

export function resolveAddressLine(address: ShippingAddress): string | null {
  const parts = [
    address.address,
    address.line1,
    address.line2,
    address.city,
  ].filter((p): p is string => Boolean(p?.trim()));

  if (parts.length === 0) return null;
  return parts.join("، ");
}
