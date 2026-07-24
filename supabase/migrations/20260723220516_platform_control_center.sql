-- WinMax Platform Control Center extensions
-- Dynamic entitlements, provider governance, promotions, and operational telemetry.

create type public.platform_provider_kind as enum (
  'ai', 'payment', 'sms', 'email', 'integration', 'storage', 'analytics'
);
create type public.platform_provider_environment as enum ('sandbox', 'production');
create type public.platform_provider_status as enum ('enabled', 'disabled', 'beta', 'coming_soon');
create type public.platform_theme_status as enum ('enabled', 'disabled', 'hidden');
create type public.promotion_type as enum ('coupon', 'campaign', 'free_trial', 'launch_offer');
create type public.promotion_status as enum ('draft', 'active', 'paused', 'expired', 'archived');
create type public.platform_job_status as enum ('queued', 'running', 'succeeded', 'failed', 'cancelled');
create type public.platform_health_status as enum ('healthy', 'degraded', 'unhealthy', 'unknown');

-- Dynamic feature permissions. A plan does not implicitly grant a feature.
create table public.platform_feature_flags (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z][a-z0-9_]*$'),
  name text not null,
  description text,
  enabled boolean not null default false,
  visible boolean not null default true,
  is_beta boolean not null default false,
  internal_only boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.billing_plan_feature_flags (
  plan_id uuid not null references public.billing_plans(id) on delete cascade,
  feature_flag_id uuid not null references public.platform_feature_flags(id) on delete cascade,
  enabled boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (plan_id, feature_flag_id)
);

-- A generic registry makes every third-party dependency manageable without
-- coupling billing or core data models to a specific vendor.
create table public.platform_service_providers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z][a-z0-9_]*$'),
  name text not null,
  kind public.platform_provider_kind not null,
  status public.platform_provider_status not null default 'disabled',
  environment public.platform_provider_environment not null default 'sandbox',
  priority integer not null default 100 check (priority >= 0),
  is_default boolean not null default false,
  cost_metadata jsonb not null default '{}'::jsonb,
  public_config jsonb not null default '{}'::jsonb,
  encrypted_config text,
  documentation_url text,
  last_health_check_at timestamptz,
  health_status public.platform_health_status not null default 'unknown',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (kind, priority)
);

create unique index platform_service_providers_one_default_per_kind_idx
  on public.platform_service_providers(kind)
  where is_default = true and status = 'enabled';

create table public.platform_theme_catalog (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z][a-z0-9-]*$'),
  name text not null,
  description text,
  status public.platform_theme_status not null default 'disabled',
  is_premium boolean not null default false,
  is_featured boolean not null default false,
  price_minor integer not null default 0 check (price_minor >= 0),
  currency text not null default 'DZD' check (char_length(currency) = 3),
  version text not null default '1.0.0',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.platform_promotions (
  id uuid primary key default gen_random_uuid(),
  code text unique,
  name text not null,
  type public.promotion_type not null,
  status public.promotion_status not null default 'draft',
  description text,
  starts_at timestamptz,
  ends_at timestamptz,
  max_redemptions integer check (max_redemptions is null or max_redemptions > 0),
  redemption_count integer not null default 0 check (redemption_count >= 0),
  rules jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.platform_login_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  event_type text not null check (event_type in ('sign_in', 'sign_out', 'failed_sign_in', 'password_reset')),
  ip_address inet,
  user_agent text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.platform_job_runs (
  id uuid primary key default gen_random_uuid(),
  job_key text not null check (job_key ~ '^[a-z][a-z0-9_.]*$'),
  status public.platform_job_status not null default 'queued',
  queue_name text,
  payload jsonb not null default '{}'::jsonb,
  attempts integer not null default 0 check (attempts >= 0),
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.platform_health_checks (
  id uuid primary key default gen_random_uuid(),
  component text not null,
  status public.platform_health_status not null,
  latency_ms integer check (latency_ms is null or latency_ms >= 0),
  details jsonb not null default '{}'::jsonb,
  checked_at timestamptz not null default timezone('utc', now())
);

create index billing_plan_feature_flags_feature_idx
  on public.billing_plan_feature_flags(feature_flag_id);
create index platform_service_providers_kind_status_idx
  on public.platform_service_providers(kind, status);
create index platform_promotions_status_dates_idx
  on public.platform_promotions(status, starts_at, ends_at);
create index platform_login_events_user_created_idx
  on public.platform_login_events(user_id, created_at desc);
create index platform_job_runs_status_created_idx
  on public.platform_job_runs(status, created_at desc);
create index platform_health_checks_component_checked_idx
  on public.platform_health_checks(component, checked_at desc);

create trigger platform_feature_flags_set_updated_at before update on public.platform_feature_flags
  for each row execute function public.handle_updated_at();
create trigger platform_service_providers_set_updated_at before update on public.platform_service_providers
  for each row execute function public.handle_updated_at();
create trigger platform_theme_catalog_set_updated_at before update on public.platform_theme_catalog
  for each row execute function public.handle_updated_at();
create trigger platform_promotions_set_updated_at before update on public.platform_promotions
  for each row execute function public.handle_updated_at();

-- Catalog entries are configuration records, not active connections. Credentials
-- are intentionally absent until a platform administrator configures them.
insert into public.platform_service_providers (
  slug, name, kind, status, environment, priority, documentation_url
)
values
  ('openai', 'OpenAI', 'ai', 'disabled', 'production', 10, 'https://platform.openai.com/docs'),
  ('anthropic', 'Anthropic', 'ai', 'disabled', 'production', 20, 'https://docs.anthropic.com'),
  ('google_ai', 'Google AI', 'ai', 'disabled', 'production', 30, 'https://ai.google.dev'),
  ('groq', 'Groq', 'ai', 'disabled', 'production', 40, 'https://console.groq.com/docs'),
  ('deepseek', 'DeepSeek', 'ai', 'disabled', 'production', 50, 'https://platform.deepseek.com/docs'),
  ('openrouter', 'OpenRouter', 'ai', 'disabled', 'production', 60, 'https://openrouter.ai/docs'),
  ('stripe', 'Stripe', 'payment', 'coming_soon', 'sandbox', 10, 'https://docs.stripe.com'),
  ('paypal', 'PayPal', 'payment', 'coming_soon', 'sandbox', 20, 'https://developer.paypal.com/docs'),
  ('cib', 'CIB', 'payment', 'coming_soon', 'production', 30, null),
  ('edahabia', 'Edahabia', 'payment', 'coming_soon', 'production', 40, null),
  ('baridimob', 'BaridiMob', 'payment', 'coming_soon', 'production', 50, null),
  ('bank_transfer', 'Bank Transfer', 'payment', 'enabled', 'production', 60, null),
  ('twilio', 'Twilio', 'sms', 'disabled', 'production', 10, 'https://www.twilio.com/docs'),
  ('smtp', 'SMTP', 'email', 'disabled', 'production', 10, null),
  ('resend', 'Resend', 'email', 'disabled', 'production', 20, 'https://resend.com/docs'),
  ('sendgrid', 'SendGrid', 'email', 'disabled', 'production', 30, 'https://docs.sendgrid.com'),
  ('mailgun', 'Mailgun', 'email', 'disabled', 'production', 40, 'https://documentation.mailgun.com'),
  ('amazon_ses', 'Amazon SES', 'email', 'disabled', 'production', 50, 'https://docs.aws.amazon.com/ses'),
  ('meta', 'Meta', 'integration', 'disabled', 'production', 10, 'https://developers.facebook.com/docs'),
  ('google', 'Google', 'integration', 'disabled', 'production', 20, 'https://developers.google.com'),
  ('tiktok', 'TikTok', 'integration', 'disabled', 'production', 30, 'https://developers.tiktok.com'),
  ('whatsapp', 'WhatsApp', 'integration', 'disabled', 'production', 40, 'https://developers.facebook.com/docs/whatsapp'),
  ('telegram', 'Telegram', 'integration', 'disabled', 'production', 50, 'https://core.telegram.org/bots/api'),
  ('google_sheets', 'Google Sheets', 'integration', 'disabled', 'production', 60, 'https://developers.google.com/sheets')
on conflict (slug) do nothing;

insert into public.platform_permissions (code, description)
values
  ('features:read', 'View feature flags'),
  ('features:manage', 'Manage feature flags and plan entitlements'),
  ('providers:read', 'View platform service providers'),
  ('providers:manage', 'Manage platform service providers'),
  ('themes:read', 'View platform theme catalog'),
  ('themes:manage', 'Manage platform theme catalog'),
  ('promotions:read', 'View promotions'),
  ('promotions:manage', 'Manage promotions'),
  ('monitoring:read', 'View platform health and operational telemetry'),
  ('security:read', 'View security and login activity')
on conflict (code) do nothing;

insert into public.platform_role_permissions (role_id, permission_id)
select r.id, p.id
from public.platform_roles r
join public.platform_permissions p on p.code in (
  'features:read', 'features:manage', 'providers:read', 'providers:manage',
  'themes:read', 'themes:manage', 'promotions:read', 'promotions:manage',
  'monitoring:read', 'security:read'
)
where r.key = 'platform_admin'
on conflict do nothing;

alter table public.platform_feature_flags enable row level security;
alter table public.billing_plan_feature_flags enable row level security;
alter table public.platform_service_providers enable row level security;
alter table public.platform_theme_catalog enable row level security;
alter table public.platform_promotions enable row level security;
alter table public.platform_login_events enable row level security;
alter table public.platform_job_runs enable row level security;
alter table public.platform_health_checks enable row level security;

alter table public.platform_feature_flags force row level security;
alter table public.billing_plan_feature_flags force row level security;
alter table public.platform_service_providers force row level security;
alter table public.platform_theme_catalog force row level security;
alter table public.platform_promotions force row level security;
alter table public.platform_login_events force row level security;
alter table public.platform_job_runs force row level security;
alter table public.platform_health_checks force row level security;

create policy "platform_feature_flags_admin_all" on public.platform_feature_flags
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "billing_plan_feature_flags_admin_all" on public.billing_plan_feature_flags
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "platform_service_providers_admin_all" on public.platform_service_providers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "platform_theme_catalog_admin_all" on public.platform_theme_catalog
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "platform_promotions_admin_all" on public.platform_promotions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "platform_login_events_admin_select" on public.platform_login_events
  for select to authenticated using (public.is_admin());
create policy "platform_job_runs_admin_select" on public.platform_job_runs
  for select to authenticated using (public.is_admin());
create policy "platform_health_checks_admin_select" on public.platform_health_checks
  for select to authenticated using (public.is_admin());

grant select, insert, update, delete on
  public.platform_feature_flags,
  public.billing_plan_feature_flags,
  public.platform_service_providers,
  public.platform_theme_catalog,
  public.platform_promotions
to authenticated;
grant select on
  public.platform_login_events,
  public.platform_job_runs,
  public.platform_health_checks
to authenticated;
