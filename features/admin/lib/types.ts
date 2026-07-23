export type AdminStore = {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  ownerEmail: string | null;
  status: "draft" | "active" | "paused" | "suspended";
  plan: string;
  onboardingCompleted: boolean;
  createdAt: string;
};

export type AdminUser = {
  id: string;
  email: string;
  fullName: string | null;
  role: "admin" | "merchant" | "staff" | "customer";
  phone: string | null;
  locale: string;
  createdAt: string;
};

export type PlatformAnalytics = {
  stores: { total: number; active: number; suspended: number };
  users: { total: number; newThisMonth: number };
  commerce: { orders: number; gmv: number; currency: string };
  subscriptions: { active: number; trialing: number; pastDue: number };
};

export type BillingPlan = {
  id: string;
  code: string;
  name: string;
  amountMinor: number;
  currency: string;
  intervalUnit: "month" | "year";
  active: boolean;
};

export type AdminSubscription = {
  id: string;
  storeId: string;
  storeName: string;
  planName: string;
  status: "trialing" | "active" | "past_due" | "paused" | "cancelled" | "expired";
  currentPeriodEnd: string | null;
};

export type PlatformAuditLog = {
  id: string;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
  metadata: Record<string, unknown>;
};

export type AdminReport = {
  id: string;
  targetType: string;
  targetId: string;
  reason: string;
  status: "open" | "reviewing" | "resolved" | "dismissed";
  createdAt: string;
};

export type ModerationCase = {
  id: string;
  targetType: string;
  targetId: string;
  reason: string | null;
  status: "pending" | "approved" | "rejected" | "suspended";
  createdAt: string;
};

export type PlatformSetting = {
  key: string;
  value: Record<string, unknown>;
  description: string | null;
  isPublic: boolean;
  updatedAt: string;
};
