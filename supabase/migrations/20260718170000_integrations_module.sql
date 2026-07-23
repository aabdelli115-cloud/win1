-- WinMax Marketing Integrations module — connections, secrets, sync, webhooks, API keys, logs

-- =============================================================================
-- Enums
-- =============================================================================

create type public.integration_provider as enum (
  'meta_pixel',
  'meta_conversions_api',
  'google_analytics_4',
  'google_tag_manager',
  'google_search_console',
  'google_merchant_center',
  'google_ads',
  'microsoft_clarity',
  'tiktok_pixel',
  'tiktok_events_api',
  'snapchat_pixel',
  'google_sheets',
  'email_smtp',
  'email_resend',
  'email_mailgun',
  'email_sendgrid',
  'email_ses',
  'sms_twilio',
  'whatsapp_cloud'
);

create type public.integration_connection_status as enum (
  'disconnected',
  'connected',
  'error',
  'pending'
);

create type public.integration_health_status as enum (
  'healthy',
  'degraded',
  'unhealthy',
  'unknown'
);

create type public.integration_sync_status as enum (
  'pending',
  'running',
  'completed',
  'failed'
);

create type public.integration_log_type as enum (
  'connection',
  'sync',
  'error',
  'api',
  'webhook'
);

create type public.integration_log_level as enum (
  'info',
  'warn',
  'error'
);

create type public.webhook_direction as enum (
  'incoming',
  'outgoing'
);

create type public.webhook_delivery_status as enum (
  'pending',
  'success',
  'failed',
  'retrying'
);

-- =============================================================================
-- store_integrations — one connection per provider per store
-- =============================================================================

create table public.store_integrations (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  provider public.integration_provider not null,
  status public.integration_connection_status not null default 'disconnected',
  health_status public.integration_health_status not null default 'unknown',
  enabled boolean not null default false,
  config jsonb not null default '{}'::jsonb,
  version text not null default '1.0.0',
  last_sync_at timestamptz,
  next_sync_at timestamptz,
  auto_sync_enabled boolean not null default false,
  auto_sync_interval_minutes integer not null default 60
    check (auto_sync_interval_minutes >= 5 and auto_sync_interval_minutes <= 10080),
  last_validated_at timestamptz,
  validation_error text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (store_id, provider)
);

comment on table public.store_integrations is
  'Marketing and external service connections per store. Secrets live in integration_secrets.';

create index store_integrations_store_id_idx on public.store_integrations (store_id);
create index store_integrations_provider_idx on public.store_integrations (provider);
create index store_integrations_next_sync_idx on public.store_integrations (next_sync_at)
  where enabled = true and auto_sync_enabled = true;

create trigger store_integrations_set_updated_at
  before update on public.store_integrations
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- integration_secrets — AES-256-GCM encrypted at application layer
-- =============================================================================

create table public.integration_secrets (
  id uuid primary key default gen_random_uuid(),
  integration_id uuid not null references public.store_integrations (id) on delete cascade,
  secret_key text not null,
  encrypted_value text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (integration_id, secret_key)
);

comment on table public.integration_secrets is
  'Encrypted credentials. Values are encrypted server-side; never expose plaintext to clients.';

create index integration_secrets_integration_id_idx on public.integration_secrets (integration_id);

create trigger integration_secrets_set_updated_at
  before update on public.integration_secrets
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- integration_sync_runs — sync history and retry queue
-- =============================================================================

create table public.integration_sync_runs (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  integration_id uuid not null references public.store_integrations (id) on delete cascade,
  status public.integration_sync_status not null default 'pending',
  trigger_type text not null default 'manual'
    check (trigger_type in ('manual', 'auto', 'retry')),
  records_processed integer not null default 0,
  error_message text,
  started_at timestamptz not null default timezone('utc', now()),
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index integration_sync_runs_store_id_idx on public.integration_sync_runs (store_id);
create index integration_sync_runs_integration_id_idx on public.integration_sync_runs (integration_id);
create index integration_sync_runs_status_idx on public.integration_sync_runs (status)
  where status in ('pending', 'running');

-- =============================================================================
-- integration_logs — connection, sync, error, API, webhook logs
-- =============================================================================

create table public.integration_logs (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  integration_id uuid references public.store_integrations (id) on delete set null,
  log_type public.integration_log_type not null,
  level public.integration_log_level not null default 'info',
  message text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index integration_logs_store_id_idx on public.integration_logs (store_id);
create index integration_logs_created_at_idx on public.integration_logs (created_at desc);
create index integration_logs_type_idx on public.integration_logs (log_type);

-- =============================================================================
-- integration_webhooks — incoming and outgoing webhooks
-- =============================================================================

create table public.integration_webhooks (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  direction public.webhook_direction not null,
  name text not null,
  url text,
  endpoint_path text,
  secret_hash text not null,
  secret_encrypted text not null,
  headers jsonb not null default '{}'::jsonb,
  enabled boolean not null default true,
  event_types text[] not null default '{}',
  last_triggered_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index integration_webhooks_store_id_idx on public.integration_webhooks (store_id);

create trigger integration_webhooks_set_updated_at
  before update on public.integration_webhooks
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- integration_webhook_deliveries — delivery logs with retry support
-- =============================================================================

create table public.integration_webhook_deliveries (
  id uuid primary key default gen_random_uuid(),
  webhook_id uuid not null references public.integration_webhooks (id) on delete cascade,
  store_id uuid not null references public.stores (id) on delete cascade,
  status public.webhook_delivery_status not null default 'pending',
  request_payload jsonb not null default '{}'::jsonb,
  response_status integer,
  response_body text,
  error_message text,
  attempt_count integer not null default 0,
  max_attempts integer not null default 5,
  next_retry_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  completed_at timestamptz
);

create index integration_webhook_deliveries_webhook_id_idx
  on public.integration_webhook_deliveries (webhook_id);
create index integration_webhook_deliveries_retry_idx
  on public.integration_webhook_deliveries (next_retry_at)
  where status in ('failed', 'retrying');

-- =============================================================================
-- integration_api_keys — merchant API keys with permissions
-- =============================================================================

create table public.integration_api_keys (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  key_prefix text not null,
  key_hash text not null,
  permissions jsonb not null default '[]'::jsonb,
  expires_at timestamptz,
  last_used_at timestamptz,
  usage_count integer not null default 0,
  revoked_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index integration_api_keys_store_id_idx on public.integration_api_keys (store_id);
create index integration_api_keys_prefix_idx on public.integration_api_keys (key_prefix);

create trigger integration_api_keys_set_updated_at
  before update on public.integration_api_keys
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- RLS — store_integrations
-- =============================================================================

alter table public.store_integrations enable row level security;
alter table public.store_integrations force row level security;

create policy "store_integrations_select_owner"
  on public.store_integrations for select to authenticated
  using (public.is_store_owner(store_id));

create policy "store_integrations_insert_owner"
  on public.store_integrations for insert to authenticated
  with check (public.is_store_owner(store_id));

create policy "store_integrations_update_owner"
  on public.store_integrations for update to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "store_integrations_delete_owner"
  on public.store_integrations for delete to authenticated
  using (public.is_store_owner(store_id));

create policy "store_integrations_select_admin"
  on public.store_integrations for select to authenticated
  using (public.is_admin());

-- =============================================================================
-- RLS — integration_secrets (owners manage; values never sent decrypted to client)
-- =============================================================================

alter table public.integration_secrets enable row level security;
alter table public.integration_secrets force row level security;

create policy "integration_secrets_select_owner"
  on public.integration_secrets for select to authenticated
  using (
    exists (
      select 1 from public.store_integrations si
      where si.id = integration_id and public.is_store_owner(si.store_id)
    )
  );

create policy "integration_secrets_insert_owner"
  on public.integration_secrets for insert to authenticated
  with check (
    exists (
      select 1 from public.store_integrations si
      where si.id = integration_id and public.is_store_owner(si.store_id)
    )
  );

create policy "integration_secrets_update_owner"
  on public.integration_secrets for update to authenticated
  using (
    exists (
      select 1 from public.store_integrations si
      where si.id = integration_id and public.is_store_owner(si.store_id)
    )
  );

create policy "integration_secrets_delete_owner"
  on public.integration_secrets for delete to authenticated
  using (
    exists (
      select 1 from public.store_integrations si
      where si.id = integration_id and public.is_store_owner(si.store_id)
    )
  );

-- =============================================================================
-- RLS — integration_sync_runs
-- =============================================================================

alter table public.integration_sync_runs enable row level security;
alter table public.integration_sync_runs force row level security;

create policy "integration_sync_runs_select_owner"
  on public.integration_sync_runs for select to authenticated
  using (public.is_store_owner(store_id));

create policy "integration_sync_runs_insert_owner"
  on public.integration_sync_runs for insert to authenticated
  with check (public.is_store_owner(store_id));

create policy "integration_sync_runs_update_owner"
  on public.integration_sync_runs for update to authenticated
  using (public.is_store_owner(store_id));

-- =============================================================================
-- RLS — integration_logs
-- =============================================================================

alter table public.integration_logs enable row level security;
alter table public.integration_logs force row level security;

create policy "integration_logs_select_owner"
  on public.integration_logs for select to authenticated
  using (public.is_store_owner(store_id));

create policy "integration_logs_insert_owner"
  on public.integration_logs for insert to authenticated
  with check (public.is_store_owner(store_id));

create policy "integration_logs_delete_owner"
  on public.integration_logs for delete to authenticated
  using (public.is_store_owner(store_id));

-- =============================================================================
-- RLS — integration_webhooks
-- =============================================================================

alter table public.integration_webhooks enable row level security;
alter table public.integration_webhooks force row level security;

create policy "integration_webhooks_select_owner"
  on public.integration_webhooks for select to authenticated
  using (public.is_store_owner(store_id));

create policy "integration_webhooks_insert_owner"
  on public.integration_webhooks for insert to authenticated
  with check (public.is_store_owner(store_id));

create policy "integration_webhooks_update_owner"
  on public.integration_webhooks for update to authenticated
  using (public.is_store_owner(store_id));

create policy "integration_webhooks_delete_owner"
  on public.integration_webhooks for delete to authenticated
  using (public.is_store_owner(store_id));

-- =============================================================================
-- RLS — integration_webhook_deliveries
-- =============================================================================

alter table public.integration_webhook_deliveries enable row level security;
alter table public.integration_webhook_deliveries force row level security;

create policy "integration_webhook_deliveries_select_owner"
  on public.integration_webhook_deliveries for select to authenticated
  using (public.is_store_owner(store_id));

create policy "integration_webhook_deliveries_insert_owner"
  on public.integration_webhook_deliveries for insert to authenticated
  with check (public.is_store_owner(store_id));

create policy "integration_webhook_deliveries_update_owner"
  on public.integration_webhook_deliveries for update to authenticated
  using (public.is_store_owner(store_id));

-- =============================================================================
-- RLS — integration_api_keys
-- =============================================================================

alter table public.integration_api_keys enable row level security;
alter table public.integration_api_keys force row level security;

create policy "integration_api_keys_select_owner"
  on public.integration_api_keys for select to authenticated
  using (public.is_store_owner(store_id));

create policy "integration_api_keys_insert_owner"
  on public.integration_api_keys for insert to authenticated
  with check (public.is_store_owner(store_id));

create policy "integration_api_keys_update_owner"
  on public.integration_api_keys for update to authenticated
  using (public.is_store_owner(store_id));

create policy "integration_api_keys_delete_owner"
  on public.integration_api_keys for delete to authenticated
  using (public.is_store_owner(store_id));

-- =============================================================================
-- Grants
-- =============================================================================

grant select, insert, update, delete on public.store_integrations to authenticated;
grant select, insert, update, delete on public.integration_secrets to authenticated;
grant select, insert, update on public.integration_sync_runs to authenticated;
grant select, insert, delete on public.integration_logs to authenticated;
grant select, insert, update, delete on public.integration_webhooks to authenticated;
grant select, insert, update on public.integration_webhook_deliveries to authenticated;
grant select, insert, update, delete on public.integration_api_keys to authenticated;
