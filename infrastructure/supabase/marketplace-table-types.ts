// Marketplace table type stubs — aligned with 20260719150000_apps_marketplace.sql

import type { Json } from "@/infrastructure/supabase/database.types";

type EnumRef<K extends keyof import("@/infrastructure/supabase/database.types").Database["public"]["Enums"]> =
  import("@/infrastructure/supabase/database.types").Database["public"]["Enums"][K];

export type marketplaceTableTypes = {
  marketplace_developers: {
    Row: {
      id: string;
      profile_id: string;
      company_name: string;
      slug: string;
      website: string | null;
      support_email: string | null;
      privacy_policy_url: string | null;
      documentation_url: string | null;
      verified: boolean;
      created_at: string;
      updated_at: string;
    },
    Insert: {
      id?: string;
      profile_id: string;
      company_name: string;
      slug: string;
      website?: string | null;
      support_email?: string | null;
      privacy_policy_url?: string | null;
      documentation_url?: string | null;
      verified?: boolean;
      created_at?: string;
      updated_at?: string;
    },
    Update: {
      id?: string;
      profile_id?: string;
      company_name?: string;
      slug?: string;
      website?: string | null;
      support_email?: string | null;
      privacy_policy_url?: string | null;
      documentation_url?: string | null;
      verified?: boolean;
      created_at?: string;
      updated_at?: string;
    },
    Relationships: [],
  },
  marketplace_apps: {
    Row: {
      id: string;
      developer_id: string;
      slug: string;
      name: string;
      short_description: string;
      description: string;
      category: EnumRef<"marketplace_app_category">;
      logo_key: string;
      visibility: EnumRef<"marketplace_app_visibility">;
      pricing_type: EnumRef<"marketplace_app_pricing_type">;
      price_amount: number;
      currency: string;
      trial_days: number;
      featured: boolean;
      compatibility: Json;
      features: Json;
      support_url: string | null;
      privacy_policy_url: string | null;
      documentation_url: string | null;
      install_count: number;
      average_rating: number;
      review_count: number;
      oauth_enabled: boolean;
      webhook_enabled: boolean;
      published_at: string | null;
      created_at: string;
      updated_at: string;
    },
    Insert: {
      id?: string;
      developer_id: string;
      slug: string;
      name: string;
      short_description: string;
      description?: string;
      category: EnumRef<"marketplace_app_category">;
      logo_key?: string;
      visibility?: EnumRef<"marketplace_app_visibility">;
      pricing_type?: EnumRef<"marketplace_app_pricing_type">;
      price_amount?: number;
      currency?: string;
      trial_days?: number;
      featured?: boolean;
      compatibility?: Json;
      features?: Json;
      support_url?: string | null;
      privacy_policy_url?: string | null;
      documentation_url?: string | null;
      install_count?: number;
      average_rating?: number;
      review_count?: number;
      oauth_enabled?: boolean;
      webhook_enabled?: boolean;
      published_at?: string | null;
      created_at?: string;
      updated_at?: string;
    },
    Update: {
      id?: string;
      developer_id?: string;
      slug?: string;
      name?: string;
      short_description?: string;
      description?: string;
      category?: EnumRef<"marketplace_app_category">;
      logo_key?: string;
      visibility?: EnumRef<"marketplace_app_visibility">;
      pricing_type?: EnumRef<"marketplace_app_pricing_type">;
      price_amount?: number;
      currency?: string;
      trial_days?: number;
      featured?: boolean;
      compatibility?: Json;
      features?: Json;
      support_url?: string | null;
      privacy_policy_url?: string | null;
      documentation_url?: string | null;
      install_count?: number;
      average_rating?: number;
      review_count?: number;
      oauth_enabled?: boolean;
      webhook_enabled?: boolean;
      published_at?: string | null;
      created_at?: string;
      updated_at?: string;
    },
    Relationships: [],
  },
  marketplace_app_versions: {
    Row: {
      id: string;
      app_id: string;
      version: string;
      changelog: string;
      release_notes: string;
      compatibility: Json;
      is_latest: boolean;
      published_at: string;
      created_at: string;
    },
    Insert: {
      id?: string;
      app_id: string;
      version: string;
      changelog?: string;
      release_notes?: string;
      compatibility?: Json;
      is_latest?: boolean;
      published_at?: string;
      created_at?: string;
    },
    Update: {
      id?: string;
      app_id?: string;
      version?: string;
      changelog?: string;
      release_notes?: string;
      compatibility?: Json;
      is_latest?: boolean;
      published_at?: string;
      created_at?: string;
    },
    Relationships: [],
  },
  marketplace_app_screenshots: {
    Row: {
      id: string;
      app_id: string;
      url: string;
      caption: string | null;
      sort_order: number;
      created_at: string;
    },
    Insert: {
      id?: string;
      app_id: string;
      url: string;
      caption?: string | null;
      sort_order?: number;
      created_at?: string;
    },
    Update: {
      id?: string;
      app_id?: string;
      url?: string;
      caption?: string | null;
      sort_order?: number;
      created_at?: string;
    },
    Relationships: [],
  },
  marketplace_app_permissions: {
    Row: {
      id: string;
      app_id: string;
      permission: EnumRef<"marketplace_app_permission">;
    },
    Insert: {
      id?: string;
      app_id: string;
      permission: EnumRef<"marketplace_app_permission">;
    },
    Update: {
      id?: string;
      app_id?: string;
      permission?: EnumRef<"marketplace_app_permission">;
    },
    Relationships: [],
  },
  marketplace_app_reviews: {
    Row: {
      id: string;
      app_id: string;
      store_id: string;
      profile_id: string;
      rating: number;
      title: string | null;
      body: string;
      status: EnumRef<"marketplace_review_status">;
      created_at: string;
      updated_at: string;
    },
    Insert: {
      id?: string;
      app_id: string;
      store_id: string;
      profile_id: string;
      rating: number;
      title?: string | null;
      body: string;
      status?: EnumRef<"marketplace_review_status">;
      created_at?: string;
      updated_at?: string;
    },
    Update: {
      id?: string;
      app_id?: string;
      store_id?: string;
      profile_id?: string;
      rating?: number;
      title?: string | null;
      body?: string;
      status?: EnumRef<"marketplace_review_status">;
      created_at?: string;
      updated_at?: string;
    },
    Relationships: [],
  },
  marketplace_app_favorites: {
    Row: {
      id: string;
      store_id: string;
      app_id: string;
      created_at: string;
    },
    Insert: {
      id?: string;
      store_id: string;
      app_id: string;
      created_at?: string;
    },
    Update: {
      id?: string;
      store_id?: string;
      app_id?: string;
      created_at?: string;
    },
    Relationships: [],
  },
  store_installed_apps: {
    Row: {
      id: string;
      store_id: string;
      app_id: string;
      version_id: string;
      status: EnumRef<"marketplace_install_status">;
      health_status: EnumRef<"marketplace_app_health_status">;
      enabled: boolean;
      auto_update: boolean;
      config: Json;
      previous_version_id: string | null;
      installed_at: string;
      last_used_at: string | null;
      uninstalled_at: string | null;
      created_at: string;
      updated_at: string;
    },
    Insert: {
      id?: string;
      store_id: string;
      app_id: string;
      version_id: string;
      status?: EnumRef<"marketplace_install_status">;
      health_status?: EnumRef<"marketplace_app_health_status">;
      enabled?: boolean;
      auto_update?: boolean;
      config?: Json;
      previous_version_id?: string | null;
      installed_at?: string;
      last_used_at?: string | null;
      uninstalled_at?: string | null;
      created_at?: string;
      updated_at?: string;
    },
    Update: {
      id?: string;
      store_id?: string;
      app_id?: string;
      version_id?: string;
      status?: EnumRef<"marketplace_install_status">;
      health_status?: EnumRef<"marketplace_app_health_status">;
      enabled?: boolean;
      auto_update?: boolean;
      config?: Json;
      previous_version_id?: string | null;
      installed_at?: string;
      last_used_at?: string | null;
      uninstalled_at?: string | null;
      created_at?: string;
      updated_at?: string;
    },
    Relationships: [],
  },
  store_app_permissions_granted: {
    Row: {
      id: string;
      installation_id: string;
      permission: EnumRef<"marketplace_app_permission">;
      granted_at: string;
    },
    Insert: {
      id?: string;
      installation_id: string;
      permission: EnumRef<"marketplace_app_permission">;
      granted_at?: string;
    },
    Update: {
      id?: string;
      installation_id?: string;
      permission?: EnumRef<"marketplace_app_permission">;
      granted_at?: string;
    },
    Relationships: [],
  },
  store_app_secrets: {
    Row: {
      id: string;
      installation_id: string;
      secret_key: string;
      encrypted_value: string;
      created_at: string;
      updated_at: string;
    },
    Insert: {
      id?: string;
      installation_id: string;
      secret_key: string;
      encrypted_value: string;
      created_at?: string;
      updated_at?: string;
    },
    Update: {
      id?: string;
      installation_id?: string;
      secret_key?: string;
      encrypted_value?: string;
      created_at?: string;
      updated_at?: string;
    },
    Relationships: [],
  },
  store_app_oauth_clients: {
    Row: {
      id: string;
      installation_id: string;
      client_id: string;
      client_secret_hash: string;
      client_secret_encrypted: string;
      redirect_uris: string[];
      scopes: EnumRef<"marketplace_app_permission">[];
      created_at: string;
      updated_at: string;
    },
    Insert: {
      id?: string;
      installation_id: string;
      client_id: string;
      client_secret_hash: string;
      client_secret_encrypted: string;
      redirect_uris?: string[];
      scopes?: EnumRef<"marketplace_app_permission">[];
      created_at?: string;
      updated_at?: string;
    },
    Update: {
      id?: string;
      installation_id?: string;
      client_id?: string;
      client_secret_hash?: string;
      client_secret_encrypted?: string;
      redirect_uris?: string[];
      scopes?: EnumRef<"marketplace_app_permission">[];
      created_at?: string;
      updated_at?: string;
    },
    Relationships: [],
  },
  store_app_oauth_tokens: {
    Row: {
      id: string;
      installation_id: string;
      access_token_hash: string;
      access_token_encrypted: string;
      refresh_token_hash: string | null;
      refresh_token_encrypted: string | null;
      scopes: EnumRef<"marketplace_app_permission">[];
      expires_at: string;
      rotated_at: string | null;
      created_at: string;
      updated_at: string;
    },
    Insert: {
      id?: string;
      installation_id: string;
      access_token_hash: string;
      access_token_encrypted: string;
      refresh_token_hash?: string | null;
      refresh_token_encrypted?: string | null;
      scopes?: EnumRef<"marketplace_app_permission">[];
      expires_at: string;
      rotated_at?: string | null;
      created_at?: string;
      updated_at?: string;
    },
    Update: {
      id?: string;
      installation_id?: string;
      access_token_hash?: string;
      access_token_encrypted?: string;
      refresh_token_hash?: string | null;
      refresh_token_encrypted?: string | null;
      scopes?: EnumRef<"marketplace_app_permission">[];
      expires_at?: string;
      rotated_at?: string | null;
      created_at?: string;
      updated_at?: string;
    },
    Relationships: [],
  },
  store_app_webhooks: {
    Row: {
      id: string;
      installation_id: string;
      store_id: string;
      url: string;
      secret_hash: string;
      secret_encrypted: string;
      event_types: EnumRef<"marketplace_webhook_event">[];
      enabled: boolean;
      last_triggered_at: string | null;
      created_at: string;
      updated_at: string;
    },
    Insert: {
      id?: string;
      installation_id: string;
      store_id: string;
      url: string;
      secret_hash: string;
      secret_encrypted: string;
      event_types?: EnumRef<"marketplace_webhook_event">[];
      enabled?: boolean;
      last_triggered_at?: string | null;
      created_at?: string;
      updated_at?: string;
    },
    Update: {
      id?: string;
      installation_id?: string;
      store_id?: string;
      url?: string;
      secret_hash?: string;
      secret_encrypted?: string;
      event_types?: EnumRef<"marketplace_webhook_event">[];
      enabled?: boolean;
      last_triggered_at?: string | null;
      created_at?: string;
      updated_at?: string;
    },
    Relationships: [],
  },
  store_app_webhook_deliveries: {
    Row: {
      id: string;
      webhook_id: string;
      store_id: string;
      installation_id: string;
      event_type: EnumRef<"marketplace_webhook_event">;
      status: EnumRef<"marketplace_webhook_delivery_status">;
      request_payload: Json;
      response_status: number | null;
      response_body: string | null;
      error_message: string | null;
      attempt_count: number;
      max_attempts: number;
      next_retry_at: string | null;
      created_at: string;
      completed_at: string | null;
    },
    Insert: {
      id?: string;
      webhook_id: string;
      store_id: string;
      installation_id: string;
      event_type: EnumRef<"marketplace_webhook_event">;
      status?: EnumRef<"marketplace_webhook_delivery_status">;
      request_payload?: Json;
      response_status?: number | null;
      response_body?: string | null;
      error_message?: string | null;
      attempt_count?: number;
      max_attempts?: number;
      next_retry_at?: string | null;
      created_at?: string;
      completed_at?: string | null;
    },
    Update: {
      id?: string;
      webhook_id?: string;
      store_id?: string;
      installation_id?: string;
      event_type?: EnumRef<"marketplace_webhook_event">;
      status?: EnumRef<"marketplace_webhook_delivery_status">;
      request_payload?: Json;
      response_status?: number | null;
      response_body?: string | null;
      error_message?: string | null;
      attempt_count?: number;
      max_attempts?: number;
      next_retry_at?: string | null;
      created_at?: string;
      completed_at?: string | null;
    },
    Relationships: [],
  },
  store_app_logs: {
    Row: {
      id: string;
      store_id: string;
      installation_id: string | null;
      log_type: EnumRef<"marketplace_app_log_type">;
      message: string;
      metadata: Json;
      created_at: string;
    },
    Insert: {
      id?: string;
      store_id: string;
      installation_id?: string | null;
      log_type: EnumRef<"marketplace_app_log_type">;
      message: string;
      metadata?: Json;
      created_at?: string;
    },
    Update: {
      id?: string;
      store_id?: string;
      installation_id?: string | null;
      log_type?: EnumRef<"marketplace_app_log_type">;
      message?: string;
      metadata?: Json;
      created_at?: string;
    },
    Relationships: [],
  },
  store_app_usage_stats: {
    Row: {
      id: string;
      installation_id: string;
      store_id: string;
      metric_key: string;
      metric_value: number;
      period_start: string;
      period_end: string;
      created_at: string;
    },
    Insert: {
      id?: string;
      installation_id: string;
      store_id: string;
      metric_key: string;
      metric_value?: number;
      period_start: string;
      period_end: string;
      created_at?: string;
    },
    Update: {
      id?: string;
      installation_id?: string;
      store_id?: string;
      metric_key?: string;
      metric_value?: number;
      period_start?: string;
      period_end?: string;
      created_at?: string;
    },
    Relationships: [],
  },
};
