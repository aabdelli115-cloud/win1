import type { Database } from "@/infrastructure/supabase/database.types";

export type MarketplaceAppCategory =
  Database["public"]["Enums"]["marketplace_app_category"];
export type MarketplaceAppVisibility =
  Database["public"]["Enums"]["marketplace_app_visibility"];
export type MarketplaceAppPricingType =
  Database["public"]["Enums"]["marketplace_app_pricing_type"];
export type MarketplaceAppPermission =
  Database["public"]["Enums"]["marketplace_app_permission"];
export type MarketplaceInstallStatus =
  Database["public"]["Enums"]["marketplace_install_status"];
export type MarketplaceAppHealthStatus =
  Database["public"]["Enums"]["marketplace_app_health_status"];
export type MarketplaceWebhookEvent =
  Database["public"]["Enums"]["marketplace_webhook_event"];
export type MarketplaceWebhookDeliveryStatus =
  Database["public"]["Enums"]["marketplace_webhook_delivery_status"];
export type MarketplaceReviewStatus =
  Database["public"]["Enums"]["marketplace_review_status"];

export type MarketplaceSortOption =
  | "featured"
  | "newest"
  | "most_installed"
  | "highest_rated"
  | "name";

export type MarketplaceAppRow = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  category: MarketplaceAppCategory;
  logoKey: string;
  visibility: MarketplaceAppVisibility;
  pricingType: MarketplaceAppPricingType;
  priceAmount: number;
  currency: string;
  trialDays: number;
  featured: boolean;
  compatibility: Record<string, unknown>;
  features: string[];
  supportUrl: string | null;
  privacyPolicyUrl: string | null;
  documentationUrl: string | null;
  installCount: number;
  averageRating: number;
  reviewCount: number;
  oauthEnabled: boolean;
  webhookEnabled: boolean;
  publishedAt: string | null;
  updatedAt: string;
  developer: {
    id: string;
    companyName: string;
    slug: string;
    verified: boolean;
    website: string | null;
    supportEmail: string | null;
  };
  latestVersion: {
    id: string;
    version: string;
    changelog: string;
    releaseNotes: string;
    publishedAt: string;
  } | null;
  screenshots: Array<{ id: string; url: string; caption: string | null }>;
  permissions: MarketplaceAppPermission[];
  isFavorite: boolean;
  isInstalled: boolean;
  installationId: string | null;
};

export type MarketplaceListResult = {
  items: MarketplaceAppRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type InstalledAppRow = {
  id: string;
  storeId: string;
  appId: string;
  appSlug: string;
  appName: string;
  logoKey: string;
  category: MarketplaceAppCategory;
  status: MarketplaceInstallStatus;
  healthStatus: MarketplaceAppHealthStatus;
  enabled: boolean;
  autoUpdate: boolean;
  config: Record<string, unknown>;
  version: string;
  versionId: string;
  previousVersionId: string | null;
  installedAt: string;
  lastUsedAt: string | null;
  permissions: MarketplaceAppPermission[];
  latestAvailableVersion: string | null;
  updateAvailable: boolean;
};

export type AppReviewRow = {
  id: string;
  appId: string;
  storeId: string;
  profileId: string;
  authorName: string;
  rating: number;
  title: string | null;
  body: string;
  status: string;
  createdAt: string;
};

export type AppDetailData = MarketplaceAppRow & {
  reviews: AppReviewRow[];
  changelog: Array<{
    version: string;
    changelog: string;
    releaseNotes: string;
    publishedAt: string;
  }>;
};

export type InstalledAppDetail = InstalledAppRow & {
  webhooks: Array<{
    id: string;
    url: string;
    eventTypes: MarketplaceWebhookEvent[];
    enabled: boolean;
    lastTriggeredAt: string | null;
  }>;
  oauthClient: {
    clientId: string;
    redirectUris: string[];
    scopes: MarketplaceAppPermission[];
  } | null;
  secretKeys: string[];
  usageStats: Array<{
    metricKey: string;
    metricValue: number;
    periodStart: string;
    periodEnd: string;
  }>;
  logs: Array<{
    id: string;
    logType: string;
    message: string;
    createdAt: string;
  }>;
};

export type DeveloperAppRow = {
  id: string;
  slug: string;
  name: string;
  category: MarketplaceAppCategory;
  visibility: MarketplaceAppVisibility;
  installCount: number;
  averageRating: number;
  reviewCount: number;
  latestVersion: string | null;
  updatedAt: string;
};

export type AppActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export type MarketplaceFilters = {
  search: string;
  category: MarketplaceAppCategory | "all";
  sort: MarketplaceSortOption;
  page: number;
  pageSize: number;
};
