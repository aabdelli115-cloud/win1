import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/infrastructure/supabase/database.types";
import {
  parseShippingAddress,
  resolveAddressLine,
  resolveProvince,
} from "@/features/orders/lib/address";
import {
  DEFAULT_ORDER_PAGE_SIZE,
  type DateRangePreset,
} from "@/features/orders/lib/constants";
import type {
  OrderDetail,
  OrderLineItem,
  OrderListFilters,
  OrderListItem,
  OrderListResult,
  OrderTimelineEntry,
} from "@/features/orders/lib/types";

type Client = SupabaseClient<Database>;

const LIST_SELECT =
  "id, order_number, status, payment_method, customer_name, customer_phone, shipping_address, line_items, total_amount, currency, delivery_company, created_at" as const;

function startOfDayUtc(date: Date): string {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  ).toISOString();
}

function dateRangeBounds(preset: DateRangePreset): { from?: string; to?: string } {
  if (preset === "all") return {};

  const now = new Date();
  const end = new Date(now);
  end.setUTCHours(23, 59, 59, 999);

  if (preset === "today") {
    return { from: startOfDayUtc(now), to: end.toISOString() };
  }

  if (preset === "week") {
    const start = new Date(now);
    const day = start.getUTCDay();
    const diff = day === 0 ? 6 : day - 1;
    start.setUTCDate(start.getUTCDate() - diff);
    return { from: startOfDayUtc(start), to: end.toISOString() };
  }

  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  return { from: start.toISOString(), to: end.toISOString() };
}

function parseLineItems(raw: unknown): OrderLineItem[] {
  if (!Array.isArray(raw)) return [];

  const items: OrderLineItem[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const name = typeof row.name === "string" ? row.name : "";
    const quantity =
      typeof row.quantity === "number" ? Math.max(0, row.quantity) : 0;
    const unitPrice =
      typeof row.unit_price_amount === "number" ? row.unit_price_amount : 0;
    const total =
      typeof row.total_amount === "number"
        ? row.total_amount
        : unitPrice * quantity;

    if (!name) continue;

    items.push({
      product_id:
        typeof row.product_id === "string" ? row.product_id : undefined,
      name,
      variant: typeof row.variant === "string" ? row.variant : null,
      image_url: typeof row.image_url === "string" ? row.image_url : null,
      quantity,
      unit_price_amount: unitPrice,
      total_amount: total,
    });
  }

  return items;
}

function toListItem(row: {
  id: string;
  order_number: string;
  status: OrderListItem["status"];
  payment_method: OrderListItem["payment_method"];
  customer_name: string | null;
  customer_phone: string | null;
  shipping_address: Json;
  line_items: Json;
  total_amount: number;
  currency: string;
  created_at: string;
}): OrderListItem {
  const address = parseShippingAddress(row.shipping_address);
  const items = parseLineItems(row.line_items);
  const productCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const firstName = items[0]?.name ?? "";
  const extra = items.length > 1 ? items.length - 1 : 0;

  return {
    id: row.id,
    order_number: row.order_number,
    status: row.status,
    payment_method: row.payment_method,
    customer_name: row.customer_name,
    customer_phone: row.customer_phone,
    province: resolveProvince(address),
    product_count: productCount,
    product_summary:
      extra > 0 ? `${firstName} +${extra}` : firstName || "—",
    total_amount: row.total_amount,
    currency: row.currency,
    created_at: row.created_at,
  };
}

export async function listOrders(
  supabase: Client,
  storeId: string,
  filters: OrderListFilters = {},
): Promise<OrderListResult> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? DEFAULT_ORDER_PAGE_SIZE;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("orders")
    .select(LIST_SELECT, { count: "exact" })
    .eq("store_id", storeId);

  if (filters.search?.trim()) {
    const q = filters.search.trim().replace(/[%_,]/g, "");
    query = query.or(
      `order_number.ilike.%${q}%,customer_name.ilike.%${q}%,customer_phone.ilike.%${q}%`,
    );
  }

  if (filters.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  if (filters.paymentMethod && filters.paymentMethod !== "all") {
    query = query.eq("payment_method", filters.paymentMethod);
  }

  if (filters.province && filters.province !== "all") {
    query = query.or(
      `shipping_address->>wilaya.eq.${filters.province},shipping_address->>wilaya_name.ilike.%${filters.province}%`,
    );
  }

  if (filters.deliveryCompany && filters.deliveryCompany !== "all") {
    query = query.eq("delivery_company", filters.deliveryCompany);
  }

  const range = dateRangeBounds(filters.dateRange ?? "all");
  if (range.from) {
    query = query.gte("created_at", range.from);
  }
  if (range.to) {
    query = query.lte("created_at", range.to);
  }

  query = query.order("created_at", { ascending: false }).range(from, to);

  const { data, error, count } = await query;

  if (error) {
    throw new Error(error.message);
  }

  const items = (data ?? []).map((row) =>
    toListItem(row as Parameters<typeof toListItem>[0]),
  );

  const { data: metaRows } = await supabase
    .from("orders")
    .select("shipping_address, delivery_company")
    .eq("store_id", storeId);

  const provinces = Array.from(
    new Set(
      (metaRows ?? [])
        .map((row) => resolveProvince(parseShippingAddress(row.shipping_address)))
        .filter((p): p is string => Boolean(p)),
    ),
  ).sort((a, b) => a.localeCompare(b));

  const deliveryCompanies = Array.from(
    new Set(
      (metaRows ?? [])
        .map((row) => row.delivery_company)
        .filter((c): c is string => Boolean(c)),
    ),
  ).sort((a, b) => a.localeCompare(b));

  return {
    items,
    total: count ?? items.length,
    page,
    pageSize,
    provinces,
    deliveryCompanies,
  };
}

export async function getOrderById(
  supabase: Client,
  storeId: string,
  orderId: string,
): Promise<OrderDetail | null> {
  const { data: order, error } = await supabase
    .from("orders")
    .select("*")
    .eq("store_id", storeId)
    .eq("id", orderId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!order) return null;

  const { data: events, error: eventsError } = await supabase
    .from("order_status_events")
    .select("id, status, created_at, changed_by")
    .eq("order_id", orderId)
    .order("created_at", { ascending: true });

  if (eventsError) {
    throw new Error(eventsError.message);
  }

  const changedByIds = Array.from(
    new Set(
      (events ?? [])
        .map((event) => event.changed_by)
        .filter((id): id is string => Boolean(id)),
    ),
  );

  let profileNames = new Map<string, string | null>();

  if (changedByIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", changedByIds);

    profileNames = new Map(
      (profiles ?? []).map((profile) => [profile.id, profile.full_name]),
    );
  }

  const address = parseShippingAddress(order.shipping_address);
  const lineItems = parseLineItems(order.line_items);

  const timeline: OrderTimelineEntry[] = (events ?? []).map((event) => ({
    id: event.id,
    status: event.status,
    created_at: event.created_at,
    changed_by_name: event.changed_by
      ? (profileNames.get(event.changed_by) ?? null)
      : null,
  }));

  return {
    ...order,
    line_items: lineItems,
    shipping_address: address,
    province: resolveProvince(address),
    address_line: resolveAddressLine(address),
    timeline,
  };
}
