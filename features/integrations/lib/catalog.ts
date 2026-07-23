import type {
  IntegrationDefinition,
  IntegrationProvider,
  MetaEventKey,
} from "@/features/integrations/lib/types";

const META_EVENTS: MetaEventKey[] = [
  "purchase",
  "initiate_checkout",
  "add_to_cart",
  "view_content",
  "lead",
  "complete_registration",
  "custom",
];

export const INTEGRATION_CATALOG: IntegrationDefinition[] = [
  {
    provider: "meta_pixel",
    category: "advertising",
    logo: "meta",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [],
    configFields: [
      { key: "pixelId", labelKey: "fields.pixelId", type: "text", required: true },
      { key: "testEventCode", labelKey: "fields.testEventCode", type: "text" },
    ],
    eventKeys: META_EVENTS,
  },
  {
    provider: "meta_conversions_api",
    category: "advertising",
    logo: "meta",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [
      { key: "accessToken", labelKey: "fields.accessToken", required: true },
    ],
    configFields: [
      { key: "pixelId", labelKey: "fields.pixelId", type: "text", required: true },
      { key: "datasetId", labelKey: "fields.datasetId", type: "text", required: true },
      { key: "testEventCode", labelKey: "fields.testEventCode", type: "text" },
      {
        key: "autoEventMapping",
        labelKey: "fields.autoEventMapping",
        type: "boolean",
      },
    ],
    eventKeys: META_EVENTS,
  },
  {
    provider: "google_analytics_4",
    category: "analytics",
    logo: "google",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [],
    configFields: [
      {
        key: "measurementId",
        labelKey: "fields.measurementId",
        type: "text",
        required: true,
        placeholderKey: "fields.measurementIdPlaceholder",
      },
    ],
  },
  {
    provider: "google_tag_manager",
    category: "analytics",
    logo: "google",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [],
    configFields: [
      { key: "containerId", labelKey: "fields.containerId", type: "text", required: true },
    ],
  },
  {
    provider: "google_search_console",
    category: "analytics",
    logo: "google",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [],
    configFields: [
      { key: "siteUrl", labelKey: "fields.siteUrl", type: "url", required: true },
      { key: "verificationToken", labelKey: "fields.verificationToken", type: "text" },
    ],
  },
  {
    provider: "google_merchant_center",
    category: "advertising",
    logo: "google",
    version: "1.0.0",
    supportsAutoSync: true,
    supportsConnectionTest: true,
    secretFields: [
      { key: "accessToken", labelKey: "fields.accessToken", required: true },
    ],
    configFields: [
      { key: "merchantId", labelKey: "fields.merchantId", type: "text", required: true },
    ],
  },
  {
    provider: "google_ads",
    category: "advertising",
    logo: "google",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [
      { key: "accessToken", labelKey: "fields.accessToken", required: true },
    ],
    configFields: [
      { key: "customerId", labelKey: "fields.customerId", type: "text", required: true },
      {
        key: "conversionId",
        labelKey: "fields.conversionId",
        type: "text",
        required: true,
      },
      { key: "conversionLabel", labelKey: "fields.conversionLabel", type: "text" },
    ],
  },
  {
    provider: "microsoft_clarity",
    category: "analytics",
    logo: "microsoft",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [],
    configFields: [
      { key: "projectId", labelKey: "fields.projectId", type: "text", required: true },
      {
        key: "heatmapsEnabled",
        labelKey: "fields.heatmapsEnabled",
        type: "boolean",
      },
      {
        key: "sessionRecordingEnabled",
        labelKey: "fields.sessionRecordingEnabled",
        type: "boolean",
      },
    ],
  },
  {
    provider: "tiktok_pixel",
    category: "advertising",
    logo: "tiktok",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [],
    configFields: [
      { key: "pixelId", labelKey: "fields.pixelId", type: "text", required: true },
    ],
  },
  {
    provider: "tiktok_events_api",
    category: "advertising",
    logo: "tiktok",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [
      { key: "accessToken", labelKey: "fields.accessToken", required: true },
    ],
    configFields: [
      { key: "pixelId", labelKey: "fields.pixelId", type: "text", required: true },
    ],
  },
  {
    provider: "snapchat_pixel",
    category: "advertising",
    logo: "snapchat",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [],
    configFields: [
      { key: "pixelId", labelKey: "fields.pixelId", type: "text", required: true },
      {
        key: "eventMapping",
        labelKey: "fields.eventMapping",
        type: "textarea",
      },
    ],
  },
  {
    provider: "google_sheets",
    category: "data",
    logo: "google",
    version: "1.0.0",
    supportsAutoSync: true,
    supportsConnectionTest: true,
    secretFields: [
      { key: "accessToken", labelKey: "fields.accessToken", required: true },
    ],
    configFields: [
      {
        key: "spreadsheetId",
        labelKey: "fields.spreadsheetId",
        type: "text",
        required: true,
      },
      { key: "worksheetName", labelKey: "fields.worksheetName", type: "text" },
      { key: "exportOrders", labelKey: "fields.exportOrders", type: "boolean" },
      { key: "exportCustomers", labelKey: "fields.exportCustomers", type: "boolean" },
      { key: "exportProducts", labelKey: "fields.exportProducts", type: "boolean" },
      { key: "exportInventory", labelKey: "fields.exportInventory", type: "boolean" },
      { key: "exportLeads", labelKey: "fields.exportLeads", type: "boolean" },
    ],
  },
  {
    provider: "email_smtp",
    category: "messaging",
    logo: "email",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [
      { key: "password", labelKey: "fields.password", required: true },
    ],
    configFields: [
      { key: "host", labelKey: "fields.smtpHost", type: "text", required: true },
      { key: "port", labelKey: "fields.smtpPort", type: "number", required: true },
      { key: "username", labelKey: "fields.smtpUsername", type: "text", required: true },
      { key: "fromEmail", labelKey: "fields.fromEmail", type: "text", required: true },
      { key: "fromName", labelKey: "fields.fromName", type: "text" },
      { key: "useTls", labelKey: "fields.useTls", type: "boolean" },
    ],
  },
  {
    provider: "email_resend",
    category: "messaging",
    logo: "resend",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [
      { key: "apiKey", labelKey: "fields.apiKey", required: true },
    ],
    configFields: [
      { key: "fromEmail", labelKey: "fields.fromEmail", type: "text", required: true },
      { key: "fromName", labelKey: "fields.fromName", type: "text" },
    ],
  },
  {
    provider: "email_mailgun",
    category: "messaging",
    logo: "mailgun",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [
      { key: "apiKey", labelKey: "fields.apiKey", required: true },
    ],
    configFields: [
      { key: "domain", labelKey: "fields.mailgunDomain", type: "text", required: true },
      { key: "fromEmail", labelKey: "fields.fromEmail", type: "text", required: true },
    ],
  },
  {
    provider: "email_sendgrid",
    category: "messaging",
    logo: "sendgrid",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [
      { key: "apiKey", labelKey: "fields.apiKey", required: true },
    ],
    configFields: [
      { key: "fromEmail", labelKey: "fields.fromEmail", type: "text", required: true },
      { key: "fromName", labelKey: "fields.fromName", type: "text" },
    ],
  },
  {
    provider: "email_ses",
    category: "messaging",
    logo: "aws",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [
      { key: "accessKeyId", labelKey: "fields.accessKeyId", required: true },
      { key: "secretAccessKey", labelKey: "fields.secretAccessKey", required: true },
    ],
    configFields: [
      { key: "region", labelKey: "fields.awsRegion", type: "text", required: true },
      { key: "fromEmail", labelKey: "fields.fromEmail", type: "text", required: true },
    ],
  },
  {
    provider: "sms_twilio",
    category: "messaging",
    logo: "twilio",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [
      { key: "authToken", labelKey: "fields.authToken", required: true },
    ],
    configFields: [
      { key: "accountSid", labelKey: "fields.accountSid", type: "text", required: true },
      { key: "fromNumber", labelKey: "fields.fromNumber", type: "text", required: true },
    ],
  },
  {
    provider: "whatsapp_cloud",
    category: "messaging",
    logo: "whatsapp",
    version: "1.0.0",
    supportsAutoSync: false,
    supportsConnectionTest: true,
    secretFields: [
      { key: "accessToken", labelKey: "fields.accessToken", required: true },
    ],
    configFields: [
      {
        key: "phoneNumberId",
        labelKey: "fields.phoneNumberId",
        type: "text",
        required: true,
      },
      {
        key: "businessAccountId",
        labelKey: "fields.businessAccountId",
        type: "text",
        required: true,
      },
      {
        key: "webhookVerifyToken",
        labelKey: "fields.webhookVerifyToken",
        type: "text",
      },
    ],
  },
];

export const INTEGRATION_CATALOG_MAP = new Map(
  INTEGRATION_CATALOG.map((item) => [item.provider, item]),
);

export function getIntegrationDefinition(
  provider: IntegrationProvider,
): IntegrationDefinition | undefined {
  return INTEGRATION_CATALOG_MAP.get(provider);
}

export function isValidProvider(value: string): value is IntegrationProvider {
  return INTEGRATION_CATALOG_MAP.has(value as IntegrationProvider);
}

export const API_KEY_PERMISSIONS = [
  "read:products",
  "write:products",
  "read:orders",
  "write:orders",
  "read:customers",
  "read:inventory",
  "write:webhooks",
] as const;

export const WEBHOOK_EVENT_TYPES = [
  "order.created",
  "order.updated",
  "order.cancelled",
  "product.created",
  "product.updated",
  "customer.created",
  "inventory.updated",
] as const;

export const INTEGRATION_CATEGORIES = [
  "advertising",
  "analytics",
  "data",
  "messaging",
  "developer",
] as const;
