import type {
  MarketplaceAppCategory,
  MarketplaceAppPermission,
  MarketplaceSortOption,
  MarketplaceWebhookEvent,
} from "@/features/apps/lib/types";

export const DEFAULT_MARKETPLACE_PAGE_SIZE = 12;

export const MARKETPLACE_CATEGORIES: MarketplaceAppCategory[] = [
  "marketing",
  "sales",
  "analytics",
  "payments",
  "shipping",
  "inventory",
  "crm",
  "customer_support",
  "ai",
  "automation",
  "accounting",
  "design",
  "seo",
  "social_media",
  "email",
  "sms",
  "whatsapp",
  "productivity",
  "developer_tools",
];

export const MARKETPLACE_SORT_OPTIONS: MarketplaceSortOption[] = [
  "featured",
  "newest",
  "most_installed",
  "highest_rated",
  "name",
];

export const APP_PERMISSIONS: MarketplaceAppPermission[] = [
  "read_products",
  "write_products",
  "read_orders",
  "write_orders",
  "read_customers",
  "write_customers",
  "read_inventory",
  "write_inventory",
  "read_pages",
  "write_pages",
  "read_analytics",
  "write_marketing",
  "manage_store",
  "manage_apps",
];

export const WEBHOOK_EVENTS: MarketplaceWebhookEvent[] = [
  "order_created",
  "order_updated",
  "order_paid",
  "order_cancelled",
  "product_created",
  "product_updated",
  "customer_created",
  "inventory_updated",
  "app_installed",
  "app_uninstalled",
];

export const APP_LOGO_KEYS = [
  "puzzle",
  "truck",
  "message-square",
  "message-circle",
  "star",
  "shopping-cart",
  "bar-chart-3",
  "credit-card",
  "sparkles",
  "boxes",
  "search",
  "megaphone",
  "mail",
  "phone",
  "bot",
  "code",
  "palette",
  "zap",
] as const;

export type AppLogoKey = (typeof APP_LOGO_KEYS)[number];
