import type { Database } from "@/infrastructure/supabase/database.types";

export type OrderStatus = Database["public"]["Enums"]["order_status"];
export type PaymentMethod = Database["public"]["Enums"]["payment_method"];

export const ORDER_STATUSES: OrderStatus[] = [
  "new",
  "confirmed",
  "preparing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  "cod",
  "cib",
  "edahabia",
  "bank_transfer",
];

export const DEFAULT_ORDER_PAGE_SIZE = 10;

export const ORDER_PAGE_SIZE_OPTIONS = [10, 25, 50] as const;

export type DateRangePreset = "all" | "today" | "week" | "month";

export const DATE_RANGE_PRESETS: DateRangePreset[] = [
  "all",
  "today",
  "week",
  "month",
];

export const DELIVERY_COMPANIES = [
  "yalidine",
  "zr_express",
  "maystro",
  "north_delivery",
  "colis_express",
  "other",
] as const;

export const ALGERIAN_WILAYA_CODES = [
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
  "07",
  "08",
  "09",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20",
  "21",
  "22",
  "23",
  "24",
  "25",
  "26",
  "27",
  "28",
  "29",
  "30",
  "31",
  "32",
  "33",
  "34",
  "35",
  "36",
  "37",
  "38",
  "39",
  "40",
  "41",
  "42",
  "43",
  "44",
  "45",
  "46",
  "47",
  "48",
  "49",
  "50",
  "51",
  "52",
  "53",
  "54",
  "55",
  "56",
  "57",
  "58",
] as const;
