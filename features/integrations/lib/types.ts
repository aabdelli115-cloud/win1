import type { Database } from "@/infrastructure/supabase/database.types";

export type IntegrationProvider =
  Database["public"]["Enums"]["integration_provider"];

export type IntegrationConnectionStatus =
  Database["public"]["Enums"]["integration_connection_status"];

export type IntegrationHealthStatus =
  Database["public"]["Enums"]["integration_health_status"];

export type IntegrationSyncStatus =
  Database["public"]["Enums"]["integration_sync_status"];

export type IntegrationLogType =
  Database["public"]["Enums"]["integration_log_type"];

export type IntegrationLogLevel =
  Database["public"]["Enums"]["integration_log_level"];

export type WebhookDirection = Database["public"]["Enums"]["webhook_direction"];

export type WebhookDeliveryStatus =
  Database["public"]["Enums"]["webhook_delivery_status"];

export type IntegrationCategory =
  | "advertising"
  | "analytics"
  | "data"
  | "messaging"
  | "developer";

export type MetaEventKey =
  | "purchase"
  | "initiate_checkout"
  | "add_to_cart"
  | "view_content"
  | "lead"
  | "complete_registration"
  | "custom";

export type IntegrationConfig = Record<string, unknown>;

export type SecretFieldDefinition = {
  key: string;
  labelKey: string;
  required: boolean;
};

export type ConfigFieldDefinition = {
  key: string;
  labelKey: string;
  type: "text" | "url" | "number" | "boolean" | "select" | "textarea";
  required?: boolean;
  options?: { value: string; labelKey: string }[];
  placeholderKey?: string;
};

export type IntegrationDefinition = {
  provider: IntegrationProvider;
  category: IntegrationCategory;
  logo: string;
  version: string;
  supportsAutoSync: boolean;
  supportsConnectionTest: boolean;
  secretFields: SecretFieldDefinition[];
  configFields: ConfigFieldDefinition[];
  eventKeys?: MetaEventKey[];
};

export type IntegrationConnectionRow = {
  id: string;
  storeId: string;
  provider: IntegrationProvider;
  status: IntegrationConnectionStatus;
  healthStatus: IntegrationHealthStatus;
  enabled: boolean;
  config: IntegrationConfig;
  version: string;
  lastSyncAt: string | null;
  nextSyncAt: string | null;
  autoSyncEnabled: boolean;
  autoSyncIntervalMinutes: number;
  lastValidatedAt: string | null;
  validationError: string | null;
  createdAt: string;
  updatedAt: string;
  secretKeys: string[];
};

export type IntegrationCardData = {
  definition: IntegrationDefinition;
  connection: IntegrationConnectionRow | null;
};

export type IntegrationSyncRunRow = {
  id: string;
  integrationId: string;
  provider: IntegrationProvider;
  status: IntegrationSyncStatus;
  triggerType: string;
  recordsProcessed: number;
  errorMessage: string | null;
  startedAt: string;
  completedAt: string | null;
};

export type IntegrationLogRow = {
  id: string;
  integrationId: string | null;
  provider: IntegrationProvider | null;
  logType: IntegrationLogType;
  level: IntegrationLogLevel;
  message: string;
  metadata: Record<string, unknown>;
  createdAt: string;
};

export type WebhookRow = {
  id: string;
  direction: WebhookDirection;
  name: string;
  url: string | null;
  endpointPath: string | null;
  headers: Record<string, string>;
  enabled: boolean;
  eventTypes: string[];
  lastTriggeredAt: string | null;
  createdAt: string;
  hasSecret: boolean;
};

export type WebhookDeliveryRow = {
  id: string;
  webhookId: string;
  webhookName: string;
  status: WebhookDeliveryStatus;
  responseStatus: number | null;
  errorMessage: string | null;
  attemptCount: number;
  createdAt: string;
  completedAt: string | null;
};

export type ApiKeyRow = {
  id: string;
  name: string;
  keyPrefix: string;
  permissions: string[];
  expiresAt: string | null;
  lastUsedAt: string | null;
  usageCount: number;
  revokedAt: string | null;
  createdAt: string;
};

export type IntegrationsOverview = {
  connections: IntegrationConnectionRow[];
  webhooks: WebhookRow[];
  apiKeys: ApiKeyRow[];
  pendingSyncCount: number;
  failedDeliveryCount: number;
};

export type IntegrationActionResult<T = void> =
  | { success: true; data?: T }
  | {
      success: false;
      error:
        | "auth_required"
        | "store_not_found"
        | "not_found"
        | "validation_failed"
        | "save_failed"
        | "delete_failed"
        | "test_failed"
        | "sync_failed"
        | "encryption_unavailable";
      fieldErrors?: Record<string, string>;
      message?: string;
    };

export type SaveIntegrationInput = {
  provider: IntegrationProvider;
  enabled: boolean;
  config: IntegrationConfig;
  secrets: Record<string, string>;
  autoSyncEnabled?: boolean;
  autoSyncIntervalMinutes?: number;
};

export type CreateWebhookInput = {
  direction: WebhookDirection;
  name: string;
  url?: string;
  headers?: Record<string, string>;
  eventTypes?: string[];
  enabled?: boolean;
};

export type CreateApiKeyInput = {
  name: string;
  permissions: string[];
  expiresAt?: string | null;
};

export type LogsFilter = {
  logType?: IntegrationLogType;
  level?: IntegrationLogLevel;
  search?: string;
  limit?: number;
};
