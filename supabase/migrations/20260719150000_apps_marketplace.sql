-- WinMax Apps Marketplace — catalog, installations, OAuth, webhooks, developer platform

-- =============================================================================
-- Enums
-- =============================================================================

create type public.marketplace_app_category as enum (
  'marketing',
  'sales',
  'analytics',
  'payments',
  'shipping',
  'inventory',
  'crm',
  'customer_support',
  'ai',
  'automation',
  'accounting',
  'design',
  'seo',
  'social_media',
  'email',
  'sms',
  'whatsapp',
  'productivity',
  'developer_tools'
);

create type public.marketplace_app_visibility as enum (
  'draft',
  'private',
  'public'
);

create type public.marketplace_app_pricing_type as enum (
  'free',
  'paid',
  'subscription',
  'one_time',
  'usage_based'
);

create type public.marketplace_app_permission as enum (
  'read_products',
  'write_products',
  'read_orders',
  'write_orders',
  'read_customers',
  'write_customers',
  'read_inventory',
  'write_inventory',
  'read_pages',
  'write_pages',
  'read_analytics',
  'write_marketing',
  'manage_store',
  'manage_apps'
);

create type public.marketplace_install_status as enum (
  'installing',
  'active',
  'disabled',
  'error',
  'uninstalling'
);

create type public.marketplace_app_health_status as enum (
  'healthy',
  'degraded',
  'unhealthy',
  'unknown'
);

create type public.marketplace_webhook_event as enum (
  'order_created',
  'order_updated',
  'order_paid',
  'order_cancelled',
  'product_created',
  'product_updated',
  'customer_created',
  'inventory_updated',
  'app_installed',
  'app_uninstalled'
);

create type public.marketplace_webhook_delivery_status as enum (
  'pending',
  'success',
  'failed',
  'retrying'
);

create type public.marketplace_review_status as enum (
  'pending',
  'approved',
  'rejected'
);

create type public.marketplace_app_log_type as enum (
  'install',
  'uninstall',
  'config',
  'oauth',
  'webhook',
  'permission',
  'error',
  'audit'
);

-- =============================================================================
-- marketplace_developers
-- =============================================================================

create table public.marketplace_developers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  company_name text not null,
  slug text not null,
  website text,
  support_email text,
  privacy_policy_url text,
  documentation_url text,
  verified boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (profile_id),
  unique (slug),
  constraint marketplace_developers_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create index marketplace_developers_profile_id_idx on public.marketplace_developers (profile_id);

create trigger marketplace_developers_set_updated_at
  before update on public.marketplace_developers
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- marketplace_apps
-- =============================================================================

create table public.marketplace_apps (
  id uuid primary key default gen_random_uuid(),
  developer_id uuid not null references public.marketplace_developers (id) on delete restrict,
  slug text not null unique,
  name text not null,
  short_description text not null,
  description text not null default '',
  category public.marketplace_app_category not null,
  logo_key text not null default 'puzzle',
  visibility public.marketplace_app_visibility not null default 'draft',
  pricing_type public.marketplace_app_pricing_type not null default 'free',
  price_amount integer not null default 0 check (price_amount >= 0),
  currency text not null default 'DZD' check (currency ~ '^[A-Z]{3}$'),
  trial_days integer not null default 0 check (trial_days >= 0),
  featured boolean not null default false,
  compatibility jsonb not null default '{"minPlatformVersion":"1.0.0"}'::jsonb,
  features jsonb not null default '[]'::jsonb,
  support_url text,
  privacy_policy_url text,
  documentation_url text,
  install_count integer not null default 0 check (install_count >= 0),
  average_rating numeric(3, 2) not null default 0 check (average_rating >= 0 and average_rating <= 5),
  review_count integer not null default 0 check (review_count >= 0),
  oauth_enabled boolean not null default false,
  webhook_enabled boolean not null default true,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint marketplace_apps_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create index marketplace_apps_category_idx on public.marketplace_apps (category);
create index marketplace_apps_visibility_idx on public.marketplace_apps (visibility);
create index marketplace_apps_featured_idx on public.marketplace_apps (featured) where featured = true;
create index marketplace_apps_install_count_idx on public.marketplace_apps (install_count desc);

create trigger marketplace_apps_set_updated_at
  before update on public.marketplace_apps
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- marketplace_app_versions
-- =============================================================================

create table public.marketplace_app_versions (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.marketplace_apps (id) on delete cascade,
  version text not null,
  changelog text not null default '',
  release_notes text not null default '',
  compatibility jsonb not null default '{}'::jsonb,
  is_latest boolean not null default false,
  published_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  unique (app_id, version)
);

create index marketplace_app_versions_app_id_idx on public.marketplace_app_versions (app_id);
create unique index marketplace_app_versions_latest_idx
  on public.marketplace_app_versions (app_id)
  where is_latest = true;

-- =============================================================================
-- marketplace_app_screenshots
-- =============================================================================

create table public.marketplace_app_screenshots (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.marketplace_apps (id) on delete cascade,
  url text not null,
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index marketplace_app_screenshots_app_id_idx on public.marketplace_app_screenshots (app_id);

-- =============================================================================
-- marketplace_app_permissions — required permissions per app
-- =============================================================================

create table public.marketplace_app_permissions (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.marketplace_apps (id) on delete cascade,
  permission public.marketplace_app_permission not null,
  unique (app_id, permission)
);

create index marketplace_app_permissions_app_id_idx on public.marketplace_app_permissions (app_id);

-- =============================================================================
-- marketplace_app_reviews
-- =============================================================================

create table public.marketplace_app_reviews (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.marketplace_apps (id) on delete cascade,
  store_id uuid not null references public.stores (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  title text,
  body text not null,
  status public.marketplace_review_status not null default 'pending',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (app_id, store_id)
);

create index marketplace_app_reviews_app_id_idx on public.marketplace_app_reviews (app_id);
create index marketplace_app_reviews_status_idx on public.marketplace_app_reviews (status);

create trigger marketplace_app_reviews_set_updated_at
  before update on public.marketplace_app_reviews
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- marketplace_app_favorites
-- =============================================================================

create table public.marketplace_app_favorites (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  app_id uuid not null references public.marketplace_apps (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (store_id, app_id)
);

create index marketplace_app_favorites_store_id_idx on public.marketplace_app_favorites (store_id);

-- =============================================================================
-- store_installed_apps
-- =============================================================================

create table public.store_installed_apps (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  app_id uuid not null references public.marketplace_apps (id) on delete restrict,
  version_id uuid not null references public.marketplace_app_versions (id) on delete restrict,
  status public.marketplace_install_status not null default 'installing',
  health_status public.marketplace_app_health_status not null default 'unknown',
  enabled boolean not null default true,
  auto_update boolean not null default true,
  config jsonb not null default '{}'::jsonb,
  previous_version_id uuid references public.marketplace_app_versions (id) on delete set null,
  installed_at timestamptz not null default timezone('utc', now()),
  last_used_at timestamptz,
  uninstalled_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (store_id, app_id)
);

create index store_installed_apps_store_id_idx on public.store_installed_apps (store_id);
create index store_installed_apps_app_id_idx on public.store_installed_apps (app_id);
create index store_installed_apps_status_idx on public.store_installed_apps (status);

create trigger store_installed_apps_set_updated_at
  before update on public.store_installed_apps
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- store_app_permissions_granted
-- =============================================================================

create table public.store_app_permissions_granted (
  id uuid primary key default gen_random_uuid(),
  installation_id uuid not null references public.store_installed_apps (id) on delete cascade,
  permission public.marketplace_app_permission not null,
  granted_at timestamptz not null default timezone('utc', now()),
  unique (installation_id, permission)
);

create index store_app_permissions_granted_installation_id_idx
  on public.store_app_permissions_granted (installation_id);

-- =============================================================================
-- store_app_secrets — encrypted API keys and credentials
-- =============================================================================

create table public.store_app_secrets (
  id uuid primary key default gen_random_uuid(),
  installation_id uuid not null references public.store_installed_apps (id) on delete cascade,
  secret_key text not null,
  encrypted_value text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (installation_id, secret_key)
);

create index store_app_secrets_installation_id_idx on public.store_app_secrets (installation_id);

create trigger store_app_secrets_set_updated_at
  before update on public.store_app_secrets
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- store_app_oauth_clients — OAuth app credentials per installation
-- =============================================================================

create table public.store_app_oauth_clients (
  id uuid primary key default gen_random_uuid(),
  installation_id uuid not null references public.store_installed_apps (id) on delete cascade,
  client_id text not null unique,
  client_secret_hash text not null,
  client_secret_encrypted text not null,
  redirect_uris text[] not null default '{}',
  scopes public.marketplace_app_permission[] not null default '{}',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (installation_id)
);

create trigger store_app_oauth_clients_set_updated_at
  before update on public.store_app_oauth_clients
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- store_app_oauth_tokens
-- =============================================================================

create table public.store_app_oauth_tokens (
  id uuid primary key default gen_random_uuid(),
  installation_id uuid not null references public.store_installed_apps (id) on delete cascade,
  access_token_hash text not null,
  access_token_encrypted text not null,
  refresh_token_hash text,
  refresh_token_encrypted text,
  scopes public.marketplace_app_permission[] not null default '{}',
  expires_at timestamptz not null,
  rotated_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index store_app_oauth_tokens_installation_id_idx on public.store_app_oauth_tokens (installation_id);
create index store_app_oauth_tokens_expires_at_idx on public.store_app_oauth_tokens (expires_at);

create trigger store_app_oauth_tokens_set_updated_at
  before update on public.store_app_oauth_tokens
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- store_app_webhooks
-- =============================================================================

create table public.store_app_webhooks (
  id uuid primary key default gen_random_uuid(),
  installation_id uuid not null references public.store_installed_apps (id) on delete cascade,
  store_id uuid not null references public.stores (id) on delete cascade,
  url text not null,
  secret_hash text not null,
  secret_encrypted text not null,
  event_types public.marketplace_webhook_event[] not null default '{}',
  enabled boolean not null default true,
  last_triggered_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index store_app_webhooks_installation_id_idx on public.store_app_webhooks (installation_id);
create index store_app_webhooks_store_id_idx on public.store_app_webhooks (store_id);

create trigger store_app_webhooks_set_updated_at
  before update on public.store_app_webhooks
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- store_app_webhook_deliveries
-- =============================================================================

create table public.store_app_webhook_deliveries (
  id uuid primary key default gen_random_uuid(),
  webhook_id uuid not null references public.store_app_webhooks (id) on delete cascade,
  store_id uuid not null references public.stores (id) on delete cascade,
  installation_id uuid not null references public.store_installed_apps (id) on delete cascade,
  event_type public.marketplace_webhook_event not null,
  status public.marketplace_webhook_delivery_status not null default 'pending',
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

create index store_app_webhook_deliveries_webhook_id_idx on public.store_app_webhook_deliveries (webhook_id);
create index store_app_webhook_deliveries_retry_idx
  on public.store_app_webhook_deliveries (next_retry_at)
  where status in ('failed', 'retrying');

-- =============================================================================
-- store_app_logs — audit and operational logs
-- =============================================================================

create table public.store_app_logs (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  installation_id uuid references public.store_installed_apps (id) on delete set null,
  log_type public.marketplace_app_log_type not null,
  message text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index store_app_logs_store_id_idx on public.store_app_logs (store_id);
create index store_app_logs_created_at_idx on public.store_app_logs (created_at desc);

-- =============================================================================
-- store_app_usage_stats
-- =============================================================================

create table public.store_app_usage_stats (
  id uuid primary key default gen_random_uuid(),
  installation_id uuid not null references public.store_installed_apps (id) on delete cascade,
  store_id uuid not null references public.stores (id) on delete cascade,
  metric_key text not null,
  metric_value numeric not null default 0,
  period_start date not null,
  period_end date not null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (installation_id, metric_key, period_start)
);

create index store_app_usage_stats_installation_id_idx on public.store_app_usage_stats (installation_id);

-- =============================================================================
-- Helper: is_marketplace_developer
-- =============================================================================

create or replace function public.is_marketplace_developer(p_developer_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.marketplace_developers d
    where d.id = p_developer_id
      and d.profile_id = auth.uid()
  );
$$;

-- =============================================================================
-- Trigger: update app rating aggregates
-- =============================================================================

create or replace function public.refresh_marketplace_app_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.marketplace_apps ma
  set
    average_rating = coalesce((
      select round(avg(r.rating)::numeric, 2)
      from public.marketplace_app_reviews r
      where r.app_id = coalesce(new.app_id, old.app_id)
        and r.status = 'approved'
    ), 0),
    review_count = (
      select count(*)::integer
      from public.marketplace_app_reviews r
      where r.app_id = coalesce(new.app_id, old.app_id)
        and r.status = 'approved'
    )
  where ma.id = coalesce(new.app_id, old.app_id);
  return coalesce(new, old);
end;
$$;

create trigger marketplace_app_reviews_rating_refresh
  after insert or update or delete on public.marketplace_app_reviews
  for each row
  execute function public.refresh_marketplace_app_rating();

-- =============================================================================
-- Trigger: increment install count
-- =============================================================================

create or replace function public.refresh_marketplace_app_install_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' and new.status = 'active' then
    update public.marketplace_apps
    set install_count = install_count + 1
    where id = new.app_id;
  elsif tg_op = 'UPDATE' and old.status <> 'active' and new.status = 'active' then
    update public.marketplace_apps
    set install_count = install_count + 1
    where id = new.app_id;
  elsif tg_op = 'UPDATE' and old.status = 'active' and new.status <> 'active' then
    update public.marketplace_apps
    set install_count = greatest(install_count - 1, 0)
    where id = new.app_id;
  elsif tg_op = 'DELETE' and old.status = 'active' then
    update public.marketplace_apps
    set install_count = greatest(install_count - 1, 0)
    where id = old.app_id;
  end if;
  return coalesce(new, old);
end;
$$;

create trigger store_installed_apps_install_count_refresh
  after insert or update or delete on public.store_installed_apps
  for each row
  execute function public.refresh_marketplace_app_install_count();

-- =============================================================================
-- RLS — marketplace_developers
-- =============================================================================

alter table public.marketplace_developers enable row level security;
alter table public.marketplace_developers force row level security;

create policy "marketplace_developers_select_public"
  on public.marketplace_developers for select to authenticated
  using (true);

create policy "marketplace_developers_insert_own"
  on public.marketplace_developers for insert to authenticated
  with check (profile_id = auth.uid());

create policy "marketplace_developers_update_own"
  on public.marketplace_developers for update to authenticated
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- =============================================================================
-- RLS — marketplace_apps (public apps readable by all authenticated users)
-- =============================================================================

alter table public.marketplace_apps enable row level security;
alter table public.marketplace_apps force row level security;

create policy "marketplace_apps_select_public"
  on public.marketplace_apps for select to authenticated
  using (
    visibility = 'public'
    or public.is_marketplace_developer(developer_id)
    or public.is_admin()
  );

create policy "marketplace_apps_insert_developer"
  on public.marketplace_apps for insert to authenticated
  with check (public.is_marketplace_developer(developer_id));

create policy "marketplace_apps_update_developer"
  on public.marketplace_apps for update to authenticated
  using (public.is_marketplace_developer(developer_id))
  with check (public.is_marketplace_developer(developer_id));

create policy "marketplace_apps_delete_developer"
  on public.marketplace_apps for delete to authenticated
  using (public.is_marketplace_developer(developer_id));

-- =============================================================================
-- RLS — marketplace_app_versions, screenshots, permissions
-- =============================================================================

alter table public.marketplace_app_versions enable row level security;
alter table public.marketplace_app_versions force row level security;

create policy "marketplace_app_versions_select"
  on public.marketplace_app_versions for select to authenticated
  using (
    exists (
      select 1 from public.marketplace_apps a
      where a.id = app_id
        and (a.visibility = 'public' or public.is_marketplace_developer(a.developer_id) or public.is_admin())
    )
  );

create policy "marketplace_app_versions_manage_developer"
  on public.marketplace_app_versions for all to authenticated
  using (
    exists (
      select 1 from public.marketplace_apps a
      where a.id = app_id and public.is_marketplace_developer(a.developer_id)
    )
  )
  with check (
    exists (
      select 1 from public.marketplace_apps a
      where a.id = app_id and public.is_marketplace_developer(a.developer_id)
    )
  );

alter table public.marketplace_app_screenshots enable row level security;
alter table public.marketplace_app_screenshots force row level security;

create policy "marketplace_app_screenshots_select"
  on public.marketplace_app_screenshots for select to authenticated
  using (
    exists (
      select 1 from public.marketplace_apps a
      where a.id = app_id
        and (a.visibility = 'public' or public.is_marketplace_developer(a.developer_id) or public.is_admin())
    )
  );

create policy "marketplace_app_screenshots_manage_developer"
  on public.marketplace_app_screenshots for all to authenticated
  using (
    exists (
      select 1 from public.marketplace_apps a
      where a.id = app_id and public.is_marketplace_developer(a.developer_id)
    )
  )
  with check (
    exists (
      select 1 from public.marketplace_apps a
      where a.id = app_id and public.is_marketplace_developer(a.developer_id)
    )
  );

alter table public.marketplace_app_permissions enable row level security;
alter table public.marketplace_app_permissions force row level security;

create policy "marketplace_app_permissions_select"
  on public.marketplace_app_permissions for select to authenticated
  using (
    exists (
      select 1 from public.marketplace_apps a
      where a.id = app_id
        and (a.visibility = 'public' or public.is_marketplace_developer(a.developer_id) or public.is_admin())
    )
  );

create policy "marketplace_app_permissions_manage_developer"
  on public.marketplace_app_permissions for all to authenticated
  using (
    exists (
      select 1 from public.marketplace_apps a
      where a.id = app_id and public.is_marketplace_developer(a.developer_id)
    )
  )
  with check (
    exists (
      select 1 from public.marketplace_apps a
      where a.id = app_id and public.is_marketplace_developer(a.developer_id)
    )
  );

-- =============================================================================
-- RLS — marketplace_app_reviews
-- =============================================================================

alter table public.marketplace_app_reviews enable row level security;
alter table public.marketplace_app_reviews force row level security;

create policy "marketplace_app_reviews_select"
  on public.marketplace_app_reviews for select to authenticated
  using (status = 'approved' or public.is_store_owner(store_id) or public.is_admin());

create policy "marketplace_app_reviews_insert_owner"
  on public.marketplace_app_reviews for insert to authenticated
  with check (public.is_store_owner(store_id) and profile_id = auth.uid());

create policy "marketplace_app_reviews_update_owner"
  on public.marketplace_app_reviews for update to authenticated
  using (public.is_store_owner(store_id) and profile_id = auth.uid());

create policy "marketplace_app_reviews_moderate_admin"
  on public.marketplace_app_reviews for update to authenticated
  using (public.is_admin());

-- =============================================================================
-- RLS — marketplace_app_favorites
-- =============================================================================

alter table public.marketplace_app_favorites enable row level security;
alter table public.marketplace_app_favorites force row level security;

create policy "marketplace_app_favorites_select_owner"
  on public.marketplace_app_favorites for select to authenticated
  using (public.is_store_owner(store_id));

create policy "marketplace_app_favorites_insert_owner"
  on public.marketplace_app_favorites for insert to authenticated
  with check (public.is_store_owner(store_id));

create policy "marketplace_app_favorites_delete_owner"
  on public.marketplace_app_favorites for delete to authenticated
  using (public.is_store_owner(store_id));

-- =============================================================================
-- RLS — store_installed_apps and related store-scoped tables
-- =============================================================================

alter table public.store_installed_apps enable row level security;
alter table public.store_installed_apps force row level security;

create policy "store_installed_apps_select_owner"
  on public.store_installed_apps for select to authenticated
  using (public.is_store_owner(store_id));

create policy "store_installed_apps_insert_owner"
  on public.store_installed_apps for insert to authenticated
  with check (public.is_store_owner(store_id));

create policy "store_installed_apps_update_owner"
  on public.store_installed_apps for update to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "store_installed_apps_delete_owner"
  on public.store_installed_apps for delete to authenticated
  using (public.is_store_owner(store_id));

alter table public.store_app_permissions_granted enable row level security;
alter table public.store_app_permissions_granted force row level security;

create policy "store_app_permissions_granted_owner"
  on public.store_app_permissions_granted for all to authenticated
  using (
    exists (
      select 1 from public.store_installed_apps i
      where i.id = installation_id and public.is_store_owner(i.store_id)
    )
  )
  with check (
    exists (
      select 1 from public.store_installed_apps i
      where i.id = installation_id and public.is_store_owner(i.store_id)
    )
  );

alter table public.store_app_secrets enable row level security;
alter table public.store_app_secrets force row level security;

create policy "store_app_secrets_owner"
  on public.store_app_secrets for all to authenticated
  using (
    exists (
      select 1 from public.store_installed_apps i
      where i.id = installation_id and public.is_store_owner(i.store_id)
    )
  )
  with check (
    exists (
      select 1 from public.store_installed_apps i
      where i.id = installation_id and public.is_store_owner(i.store_id)
    )
  );

alter table public.store_app_oauth_clients enable row level security;
alter table public.store_app_oauth_clients force row level security;

create policy "store_app_oauth_clients_owner"
  on public.store_app_oauth_clients for all to authenticated
  using (
    exists (
      select 1 from public.store_installed_apps i
      where i.id = installation_id and public.is_store_owner(i.store_id)
    )
  )
  with check (
    exists (
      select 1 from public.store_installed_apps i
      where i.id = installation_id and public.is_store_owner(i.store_id)
    )
  );

alter table public.store_app_oauth_tokens enable row level security;
alter table public.store_app_oauth_tokens force row level security;

create policy "store_app_oauth_tokens_owner"
  on public.store_app_oauth_tokens for all to authenticated
  using (
    exists (
      select 1 from public.store_installed_apps i
      where i.id = installation_id and public.is_store_owner(i.store_id)
    )
  )
  with check (
    exists (
      select 1 from public.store_installed_apps i
      where i.id = installation_id and public.is_store_owner(i.store_id)
    )
  );

alter table public.store_app_webhooks enable row level security;
alter table public.store_app_webhooks force row level security;

create policy "store_app_webhooks_owner"
  on public.store_app_webhooks for all to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

alter table public.store_app_webhook_deliveries enable row level security;
alter table public.store_app_webhook_deliveries force row level security;

create policy "store_app_webhook_deliveries_owner"
  on public.store_app_webhook_deliveries for all to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

alter table public.store_app_logs enable row level security;
alter table public.store_app_logs force row level security;

create policy "store_app_logs_select_owner"
  on public.store_app_logs for select to authenticated
  using (public.is_store_owner(store_id));

create policy "store_app_logs_insert_owner"
  on public.store_app_logs for insert to authenticated
  with check (public.is_store_owner(store_id));

alter table public.store_app_usage_stats enable row level security;
alter table public.store_app_usage_stats force row level security;

create policy "store_app_usage_stats_owner"
  on public.store_app_usage_stats for select to authenticated
  using (public.is_store_owner(store_id));

create policy "store_app_usage_stats_insert_owner"
  on public.store_app_usage_stats for insert to authenticated
  with check (public.is_store_owner(store_id));

-- =============================================================================
-- Grants
-- =============================================================================

grant select, insert, update on public.marketplace_developers to authenticated;
grant select, insert, update, delete on public.marketplace_apps to authenticated;
grant select, insert, update, delete on public.marketplace_app_versions to authenticated;
grant select, insert, update, delete on public.marketplace_app_screenshots to authenticated;
grant select, insert, update, delete on public.marketplace_app_permissions to authenticated;
grant select, insert, update on public.marketplace_app_reviews to authenticated;
grant select, insert, delete on public.marketplace_app_favorites to authenticated;
grant select, insert, update, delete on public.store_installed_apps to authenticated;
grant select, insert, update, delete on public.store_app_permissions_granted to authenticated;
grant select, insert, update, delete on public.store_app_secrets to authenticated;
grant select, insert, update, delete on public.store_app_oauth_clients to authenticated;
grant select, insert, update, delete on public.store_app_oauth_tokens to authenticated;
grant select, insert, update, delete on public.store_app_webhooks to authenticated;
grant select, insert, update on public.store_app_webhook_deliveries to authenticated;
grant select, insert on public.store_app_logs to authenticated;
grant select, insert on public.store_app_usage_stats to authenticated;

-- =============================================================================
-- Seed: WinMax official developer and marketplace catalog
-- =============================================================================

do $$
declare
  v_admin_id uuid;
  v_dev_id uuid;
  v_app_id uuid;
  v_version_id uuid;
begin
  select id into v_admin_id
  from public.profiles
  where role = 'admin'
  order by created_at
  limit 1;

  if v_admin_id is null then
    select id into v_admin_id
    from public.profiles
    order by created_at
    limit 1;
  end if;

  if v_admin_id is null then
    return;
  end if;

  insert into public.marketplace_developers (
    profile_id, company_name, slug, website, support_email,
    privacy_policy_url, documentation_url, verified
  ) values (
    v_admin_id,
    'WinMax Labs',
    'winmax-labs',
    'https://winmax.app',
    'developers@winmax.app',
    'https://winmax.app/privacy',
    'https://docs.winmax.app',
    true
  )
  on conflict (profile_id) do update set
    company_name = excluded.company_name,
    verified = true
  returning id into v_dev_id;

  if v_dev_id is null then
    select id into v_dev_id from public.marketplace_developers where slug = 'winmax-labs';
  end if;

  -- WinMax Shipping
  insert into public.marketplace_apps (
    developer_id, slug, name, short_description, description, category,
    logo_key, visibility, pricing_type, featured, compatibility, features,
    support_url, privacy_policy_url, documentation_url, oauth_enabled, published_at
  ) values (
    v_dev_id,
    'winmax-shipping',
    'WinMax Shipping',
    'Connect national carriers and automate shipping labels for Algeria and MENA.',
    'WinMax Shipping integrates Yalidine, ZR Express, and custom carriers. Automate rate calculation, label printing, and tracking updates directly from your order workflow.',
    'shipping',
    'truck',
    'public',
    'free',
    true,
    '{"minPlatformVersion":"1.0.0","regions":["DZ","MA","TN"]}'::jsonb,
    '["Multi-carrier support","Automatic rate quotes","Tracking sync","Wilaya-based rules"]'::jsonb,
    'https://docs.winmax.app/apps/shipping',
    'https://winmax.app/privacy',
    'https://docs.winmax.app/apps/shipping',
    false,
    timezone('utc', now())
  )
  on conflict (slug) do nothing
  returning id into v_app_id;

  if v_app_id is not null then
    insert into public.marketplace_app_versions (app_id, version, changelog, release_notes, is_latest)
    values (v_app_id, '1.2.0', 'Added ZR Express integration', 'Initial public release with Yalidine and ZR Express.', true)
    returning id into v_version_id;

    insert into public.marketplace_app_permissions (app_id, permission) values
      (v_app_id, 'read_orders'),
      (v_app_id, 'write_orders'),
      (v_app_id, 'read_products');
  end if;

  -- WinMax SMS
  insert into public.marketplace_apps (
    developer_id, slug, name, short_description, description, category,
    logo_key, visibility, pricing_type, featured, compatibility, features,
    support_url, oauth_enabled, published_at
  ) values (
    v_dev_id,
    'winmax-sms',
    'WinMax SMS',
    'Order confirmations and delivery updates via SMS across MENA networks.',
    'Send transactional SMS for order confirmation, shipping updates, and OTP verification. Supports local Algerian operators and international gateways.',
    'sms',
    'message-square',
    'public',
    'usage_based',
    true,
    '{"minPlatformVersion":"1.0.0"}'::jsonb,
    '["Order notifications","Delivery alerts","OTP verification","Usage analytics"]'::jsonb,
    'https://docs.winmax.app/apps/sms',
    false,
    timezone('utc', now())
  )
  on conflict (slug) do nothing
  returning id into v_app_id;

  if v_app_id is not null then
    insert into public.marketplace_app_versions (app_id, version, changelog, is_latest)
    values (v_app_id, '2.0.1', 'Improved delivery rate reporting', true);

    insert into public.marketplace_app_permissions (app_id, permission) values
      (v_app_id, 'read_orders'),
      (v_app_id, 'read_customers'),
      (v_app_id, 'write_marketing');
  end if;

  -- Product Reviews Pro
  insert into public.marketplace_apps (
    developer_id, slug, name, short_description, description, category,
    logo_key, visibility, pricing_type, featured, compatibility, features, published_at
  ) values (
    v_dev_id,
    'product-reviews-pro',
    'Product Reviews Pro',
    'Collect verified reviews and display star ratings on product pages.',
    'Increase trust with photo reviews, moderation tools, and structured data for SEO. Sync ratings to Google Merchant Center.',
    'sales',
    'star',
    'public',
    'subscription',
    true,
    '{"minPlatformVersion":"1.0.0"}'::jsonb,
    '["Photo reviews","Moderation queue","SEO rich snippets","Review requests"]'::jsonb,
    timezone('utc', now())
  )
  on conflict (slug) do nothing
  returning id into v_app_id;

  if v_app_id is not null then
    insert into public.marketplace_app_versions (app_id, version, changelog, is_latest)
    values (v_app_id, '1.5.0', 'Added review request automation', true);

    insert into public.marketplace_app_permissions (app_id, permission) values
      (v_app_id, 'read_products'),
      (v_app_id, 'write_products'),
      (v_app_id, 'read_orders'),
      (v_app_id, 'read_customers');
  end if;

  -- Abandoned Cart Recovery
  insert into public.marketplace_apps (
    developer_id, slug, name, short_description, description, category,
    logo_key, visibility, pricing_type, compatibility, features, published_at
  ) values (
    v_dev_id,
    'abandoned-cart-recovery',
    'Abandoned Cart Recovery',
    'Recover lost sales with automated email, SMS, and WhatsApp sequences.',
    'Identify abandoned checkouts and send multi-channel recovery campaigns with customizable templates and performance analytics.',
    'marketing',
    'shopping-cart',
    'public',
    'subscription',
    '{"minPlatformVersion":"1.0.0"}'::jsonb,
    '["Multi-channel recovery","Smart timing","A/B templates","Revenue attribution"]'::jsonb,
    timezone('utc', now())
  )
  on conflict (slug) do nothing
  returning id into v_app_id;

  if v_app_id is not null then
    insert into public.marketplace_app_versions (app_id, version, changelog, is_latest)
    values (v_app_id, '3.1.0', 'WhatsApp recovery channel', true);

    insert into public.marketplace_app_permissions (app_id, permission) values
      (v_app_id, 'read_orders'),
      (v_app_id, 'read_customers'),
      (v_app_id, 'write_marketing');
  end if;

  -- Analytics Plus
  insert into public.marketplace_apps (
    developer_id, slug, name, short_description, description, category,
    logo_key, visibility, pricing_type, compatibility, features, oauth_enabled, published_at
  ) values (
    v_dev_id,
    'analytics-plus',
    'Analytics Plus',
    'Advanced store analytics with cohorts, funnels, and exportable reports.',
    'Go beyond basic metrics with conversion funnels, product performance cohorts, and scheduled PDF reports for your team.',
    'analytics',
    'bar-chart-3',
    'public',
    'free',
    '{"minPlatformVersion":"1.0.0"}'::jsonb,
    '["Conversion funnels","Cohort analysis","Scheduled reports","Data export"]'::jsonb,
    true,
    timezone('utc', now())
  )
  on conflict (slug) do nothing
  returning id into v_app_id;

  if v_app_id is not null then
    insert into public.marketplace_app_versions (app_id, version, changelog, is_latest)
    values (v_app_id, '1.0.0', 'Initial release', true);

    insert into public.marketplace_app_permissions (app_id, permission) values
      (v_app_id, 'read_analytics'),
      (v_app_id, 'read_orders'),
      (v_app_id, 'read_products');
  end if;

  -- CIB Payments
  insert into public.marketplace_apps (
    developer_id, slug, name, short_description, description, category,
    logo_key, visibility, pricing_type, compatibility, features, published_at
  ) values (
    v_dev_id,
    'cib-payments',
    'CIB & Edahabia Payments',
    'Accept CIB and Edahabia card payments with Algerian bank compliance.',
    'Secure payment gateway integration for CIB and Edahabia with automatic order status updates and reconciliation reports.',
    'payments',
    'credit-card',
    'public',
    'paid',
    '{"minPlatformVersion":"1.0.0","regions":["DZ"]}'::jsonb,
    '["CIB checkout","Edahabia support","Auto reconciliation","Refund workflow"]'::jsonb,
    timezone('utc', now())
  )
  on conflict (slug) do nothing
  returning id into v_app_id;

  if v_app_id is not null then
    insert into public.marketplace_app_versions (app_id, version, changelog, is_latest)
    values (v_app_id, '2.3.0', 'Edahabia 3DS support', true);

    insert into public.marketplace_app_permissions (app_id, permission) values
      (v_app_id, 'read_orders'),
      (v_app_id, 'write_orders'),
      (v_app_id, 'manage_store');
  end if;

  -- WhatsApp Commerce
  insert into public.marketplace_apps (
    developer_id, slug, name, short_description, description, category,
    logo_key, visibility, pricing_type, compatibility, features, published_at
  ) values (
    v_dev_id,
    'whatsapp-commerce',
    'WhatsApp Commerce',
    'Sell and support customers on WhatsApp with catalog sync and order bots.',
    'Connect WhatsApp Business API to sync products, receive orders, and send automated support replies in Arabic, French, and English.',
    'whatsapp',
    'message-circle',
    'public',
    'subscription',
    '{"minPlatformVersion":"1.0.0"}'::jsonb,
    '["Catalog sync","Order bot","Multi-language","Agent handoff"]'::jsonb,
    timezone('utc', now())
  )
  on conflict (slug) do nothing
  returning id into v_app_id;

  if v_app_id is not null then
    insert into public.marketplace_app_versions (app_id, version, changelog, is_latest)
    values (v_app_id, '1.4.2', 'Arabic NLP improvements', true);

    insert into public.marketplace_app_permissions (app_id, permission) values
      (v_app_id, 'read_products'),
      (v_app_id, 'read_orders'),
      (v_app_id, 'write_orders'),
      (v_app_id, 'read_customers');
  end if;

  -- AI Product Writer
  insert into public.marketplace_apps (
    developer_id, slug, name, short_description, description, category,
    logo_key, visibility, pricing_type, compatibility, features, published_at
  ) values (
    v_dev_id,
    'ai-product-writer',
    'AI Product Writer',
    'Generate SEO-optimized product descriptions in Arabic, French, and English.',
    'Use WinMax AI to write compelling product copy, bullet points, and meta descriptions tailored to MENA markets.',
    'ai',
    'sparkles',
    'public',
    'usage_based',
    '{"minPlatformVersion":"1.0.0"}'::jsonb,
    '["Multilingual copy","SEO optimization","Bulk generation","Brand tone control"]'::jsonb,
    timezone('utc', now())
  )
  on conflict (slug) do nothing
  returning id into v_app_id;

  if v_app_id is not null then
    insert into public.marketplace_app_versions (app_id, version, changelog, is_latest)
    values (v_app_id, '1.1.0', 'French dialect improvements', true);

    insert into public.marketplace_app_permissions (app_id, permission) values
      (v_app_id, 'read_products'),
      (v_app_id, 'write_products');
  end if;

  -- Inventory Sync
  insert into public.marketplace_apps (
    developer_id, slug, name, short_description, description, category,
    logo_key, visibility, pricing_type, compatibility, features, published_at
  ) values (
    v_dev_id,
    'inventory-sync',
    'Inventory Sync',
    'Sync stock levels across channels and prevent overselling.',
    'Real-time inventory synchronization with low-stock alerts, multi-location support, and webhook notifications.',
    'inventory',
    'boxes',
    'public',
    'free',
    '{"minPlatformVersion":"1.0.0"}'::jsonb,
    '["Real-time sync","Low stock alerts","Multi-location","Webhook events"]'::jsonb,
    timezone('utc', now())
  )
  on conflict (slug) do nothing
  returning id into v_app_id;

  if v_app_id is not null then
    insert into public.marketplace_app_versions (app_id, version, changelog, is_latest)
    values (v_app_id, '1.0.3', 'Webhook reliability improvements', true);

    insert into public.marketplace_app_permissions (app_id, permission) values
      (v_app_id, 'read_inventory'),
      (v_app_id, 'write_inventory'),
      (v_app_id, 'read_products');
  end if;

  -- SEO Booster
  insert into public.marketplace_apps (
    developer_id, slug, name, short_description, description, category,
    logo_key, visibility, pricing_type, compatibility, features, published_at
  ) values (
    v_dev_id,
    'seo-booster',
    'SEO Booster',
    'Automated SEO audits, schema markup, and broken link monitoring.',
    'Extend the WinMax SEO Suite with automated weekly audits, competitor keyword tracking, and AI-powered meta suggestions.',
    'seo',
    'search',
    'public',
    'subscription',
    '{"minPlatformVersion":"1.0.0"}'::jsonb,
    '["Weekly audits","Schema automation","Keyword tracking","Meta suggestions"]'::jsonb,
    timezone('utc', now())
  )
  on conflict (slug) do nothing
  returning id into v_app_id;

  if v_app_id is not null then
    insert into public.marketplace_app_versions (app_id, version, changelog, is_latest)
    values (v_app_id, '2.0.0', 'Competitor keyword module', true);

    insert into public.marketplace_app_permissions (app_id, permission) values
      (v_app_id, 'read_pages'),
      (v_app_id, 'write_pages'),
      (v_app_id, 'read_analytics');
  end if;
end;
$$;
