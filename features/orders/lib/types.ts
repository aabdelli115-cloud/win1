import type { Database } from "@/infrastructure/supabase/database.types";
import type {
  DateRangePreset,
  OrderStatus,
  PaymentMethod,
} from "@/features/orders/lib/constants";

export type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
export type OrderStatusEventRow =
  Database["public"]["Tables"]["order_status_events"]["Row"];

export type OrderLineItem = {
  product_id?: string;
  name: string;
  variant?: string | null;
  image_url?: string | null;
  quantity: number;
  unit_price_amount: number;
  total_amount: number;
};

export type ShippingAddress = {
  wilaya?: string | null;
  wilaya_name?: string | null;
  city?: string | null;
  address?: string | null;
  line1?: string | null;
  line2?: string | null;
};

export type OrderListItem = {
  id: string;
  order_number: string;
  status: OrderStatus;
  payment_method: PaymentMethod | null;
  customer_name: string | null;
  customer_phone: string | null;
  province: string | null;
  product_count: number;
  product_summary: string;
  total_amount: number;
  currency: string;
  created_at: string;
};

export type OrderListFilters = {
  search?: string;
  status?: OrderStatus | "all";
  dateRange?: DateRangePreset;
  paymentMethod?: PaymentMethod | "all";
  province?: string;
  deliveryCompany?: string;
  page?: number;
  pageSize?: number;
};

export type OrderListResult = {
  items: OrderListItem[];
  total: number;
  page: number;
  pageSize: number;
  provinces: string[];
  deliveryCompanies: string[];
};

export type OrderDetail = OrderRow & {
  line_items: OrderLineItem[];
  shipping_address: ShippingAddress;
  province: string | null;
  address_line: string | null;
  timeline: OrderTimelineEntry[];
};

export type OrderTimelineEntry = {
  id: string;
  status: OrderStatus;
  created_at: string;
  changed_by_name: string | null;
};

export type OrderActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };
