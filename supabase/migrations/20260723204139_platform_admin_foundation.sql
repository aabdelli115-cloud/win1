-- WinMax Platform Admin foundation
-- Provider-neutral billing, RBAC, organizations, moderation, platform settings,
-- audit records, and reporting. No payment provider is coupled to this schema.

create type public.organization_status as enum ('active', 'suspended', 'archived');
create type public.organization_member_role as enum ('owner', 'admin', 'member', 'viewer');
create type public.subscription_status as enum (
  'trialing', 'active', 'past_due', 'paused', 'cancelled', 'expired'
);
create type public.invoice_status as enum (
  'draft', 'open', 'paid', 'void', 'uncollectible'
);
create type public.invoice_collection_method as enum (
  'manual', 'external_provider', 'bank_transfer'
);
create type public.report_target_type as enum ('store', 'product', 'user', 'review', 'app');
create type public.report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');
create type public.moderation_status as enum ('pending', 'approved', 'rejected', 'suspended');

-- =============================================================================
-- RBAC
-- =============================================================================

create table public.platform_roles (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z][a-z0-9_]*$'),
  name text not null,
  description text,
  system_role boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.platform_permissions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[a-z][a-z0-9_]*:[a-z][a-z0-9_]*$'),
  description text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.platform_role_permissions (
  role_id uuid not null references public.platform_roles(id) on delete cascade,
  permission_id uuid not null references public.platform_permissions(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (role_id, permission_id)
);

create table public.platform_user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.platform_roles(id) on delete restrict,
  assigned_by uuid references public.profiles(id) on delete set null,
  assigned_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, role_id)
);

create trigger platform_roles_set_updated_at
  before update on public.platform_roles
  for each row execute function public.handle_updated_at();

insert into public.platform_roles (key, name, description, system_role)
values ('platform_admin', 'Platform administrator', 'Full WinMax platform administration access.', true)
on conflict (key) do nothing;

insert into public.platform_permissions (code, description)
values
  ('stores:read', 'View all stores'),
  ('stores:manage', 'Update, suspend, and manage stores'),
  ('users:read', 'View platform users'),
  ('users:manage', 'Manage platform users and access'),
  ('organizations:read', 'View organizations'),
  ('organizations:manage', 'Manage organizations and memberships'),
  ('billing:read', 'View plans, subscriptions, and invoices'),
  ('billing:manage', 'Manage plans, subscriptions, and invoices'),
  ('analytics:read', 'View platform analytics'),
  ('settings:read', 'View platform settings'),
  ('settings:manage', 'Manage platform settings'),
  ('audit:read', 'View platform audit logs'),
  ('reports:read', 'View platform reports'),
  ('reports:manage', 'Resolve platform reports'),
  ('moderation:read', 'View moderation queues'),
  ('moderation:manage', 'Moderate content and app reviews')
on conflict (code) do nothing;

insert into public.platform_role_permissions (role_id, permission_id)
select r.id, p.id
from public.platform_roles r
cross join public.platform_permissions p
where r.key = 'platform_admin'
on conflict do nothing;

insert into public.platform_user_roles (user_id, role_id)
select p.id, r.id
from public.profiles p
join public.platform_roles r on r.key = 'platform_admin'
where p.role = 'admin'
on conflict do nothing;

-- =============================================================================
-- Organizations
-- =============================================================================

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  status public.organization_status not null default 'active',
  owner_id uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.organization_member_role not null default 'member',
  created_at timestamptz not null default timezone('utc', now()),
  primary key (organization_id, user_id)
);

create index organizations_owner_id_idx on public.organizations(owner_id);
create index organization_members_user_id_idx on public.organization_members(user_id);

create trigger organizations_set_updated_at
  before update on public.organizations
  for each row execute function public.handle_updated_at();

alter table public.stores add column if not exists organization_id uuid
  references public.organizations(id) on delete set null;

create index if not exists stores_organization_id_idx on public.stores(organization_id);

-- Existing stores receive an organization owned by their merchant. The generated
-- slug is collision-safe because each store ID suffix is unique.
insert into public.organizations (name, slug, owner_id)
select
  s.name || ' Organization',
  lower(regexp_replace(s.slug, '[^a-z0-9]+', '-', 'g')) || '-' || left(s.id::text, 8),
  s.owner_id
from public.stores s
where s.organization_id is null
on conflict (slug) do nothing;

update public.stores s
set organization_id = o.id
from public.organizations o
where s.organization_id is null
  and o.owner_id = s.owner_id
  and o.slug = lower(regexp_replace(s.slug, '[^a-z0-9]+', '-', 'g')) || '-' || left(s.id::text, 8);

insert into public.organization_members (organization_id, user_id, role)
select o.id, o.owner_id, 'owner'
from public.organizations o
on conflict do nothing;

-- =============================================================================
-- Provider-neutral plans, subscriptions, and invoices
-- =============================================================================

create table public.billing_plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[a-z][a-z0-9_]*$'),
  name text not null,
  description text,
  currency text not null default 'DZD' check (char_length(currency) = 3),
  amount_minor integer not null default 0 check (amount_minor >= 0),
  interval_unit text not null default 'month' check (interval_unit in ('month', 'year')),
  interval_count integer not null default 1 check (interval_count > 0),
  trial_days integer not null default 0 check (trial_days >= 0),
  active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.billing_plan_features (
  plan_id uuid not null references public.billing_plans(id) on delete cascade,
  feature_key text not null check (feature_key ~ '^[a-z][a-z0-9_]*$'),
  enabled boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (plan_id, feature_key)
);

create table public.billing_plan_limits (
  plan_id uuid not null references public.billing_plans(id) on delete cascade,
  limit_key text not null check (limit_key ~ '^[a-z][a-z0-9_]*$'),
  limit_value bigint not null check (limit_value >= -1),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (plan_id, limit_key)
);

create table public.store_subscriptions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null unique references public.stores(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete set null,
  plan_id uuid not null references public.billing_plans(id) on delete restrict,
  status public.subscription_status not null default 'trialing',
  current_period_start timestamptz not null default timezone('utc', now()),
  current_period_end timestamptz,
  trial_end timestamptz,
  cancel_at timestamptz,
  cancelled_at timestamptz,
  external_provider text,
  external_subscription_reference text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (external_provider, external_subscription_reference)
);

create table public.subscription_events (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references public.store_subscriptions(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  event_type text not null check (event_type ~ '^[a-z][a-z0-9_]*$'),
  previous_status public.subscription_status,
  next_status public.subscription_status,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.billing_invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  store_id uuid not null references public.stores(id) on delete restrict,
  subscription_id uuid references public.store_subscriptions(id) on delete set null,
  status public.invoice_status not null default 'draft',
  collection_method public.invoice_collection_method not null default 'manual',
  currency text not null default 'DZD' check (char_length(currency) = 3),
  subtotal_minor integer not null default 0 check (subtotal_minor >= 0),
  tax_minor integer not null default 0 check (tax_minor >= 0),
  total_minor integer not null default 0 check (total_minor >= 0),
  due_at timestamptz,
  paid_at timestamptz,
  external_provider text,
  external_invoice_reference text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (external_provider, external_invoice_reference)
);

create table public.billing_invoice_line_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.billing_invoices(id) on delete cascade,
  description text not null,
  quantity integer not null default 1 check (quantity > 0),
  unit_amount_minor integer not null check (unit_amount_minor >= 0),
  total_amount_minor integer not null check (total_amount_minor >= 0),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index store_subscriptions_plan_id_idx on public.store_subscriptions(plan_id);
create index store_subscriptions_status_idx on public.store_subscriptions(status);
create index billing_invoices_store_id_idx on public.billing_invoices(store_id);
create index billing_invoices_status_idx on public.billing_invoices(status);
create index billing_invoices_due_at_idx on public.billing_invoices(due_at)
  where status in ('draft', 'open');
create index subscription_events_subscription_id_idx
  on public.subscription_events(subscription_id, created_at desc);

create trigger billing_plans_set_updated_at
  before update on public.billing_plans
  for each row execute function public.handle_updated_at();
create trigger store_subscriptions_set_updated_at
  before update on public.store_subscriptions
  for each row execute function public.handle_updated_at();
create trigger billing_invoices_set_updated_at
  before update on public.billing_invoices
  for each row execute function public.handle_updated_at();

insert into public.billing_plans (code, name, description, amount_minor)
values
  ('starter', 'Starter', 'WinMax starter plan', 0),
  ('growth', 'Growth', 'WinMax growth plan', 0),
  ('enterprise', 'Enterprise', 'WinMax enterprise plan', 0)
on conflict (code) do nothing;

insert into public.store_subscriptions (
  store_id, organization_id, plan_id, status, current_period_end
)
select
  s.id,
  s.organization_id,
  p.id,
  'active',
  timezone('utc', now()) + interval '1 month'
from public.stores s
join public.billing_plans p on p.code = coalesce(nullif(s.plan, ''), 'starter')
where not exists (
  select 1 from public.store_subscriptions ss where ss.store_id = s.id
);

-- =============================================================================
-- Global administration, audit, reporting, and moderation
-- =============================================================================

create table public.platform_settings (
  key text primary key check (key ~ '^[a-z][a-z0-9_.]*$'),
  value jsonb not null default '{}'::jsonb,
  description text,
  is_public boolean not null default false,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.platform_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null check (action ~ '^[a-z][a-z0-9_.]*$'),
  entity_type text not null check (entity_type ~ '^[a-z][a-z0-9_]*$'),
  entity_id uuid,
  organization_id uuid references public.organizations(id) on delete set null,
  store_id uuid references public.stores(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.platform_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  target_type public.report_target_type not null,
  target_id uuid not null,
  reason text not null check (char_length(trim(reason)) between 2 and 120),
  details text,
  status public.report_status not null default 'open',
  assigned_to uuid references public.profiles(id) on delete set null,
  resolved_by uuid references public.profiles(id) on delete set null,
  resolution_note text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  resolved_at timestamptz
);

create table public.moderation_cases (
  id uuid primary key default gen_random_uuid(),
  target_type public.report_target_type not null,
  target_id uuid not null,
  status public.moderation_status not null default 'pending',
  reason text,
  assigned_to uuid references public.profiles(id) on delete set null,
  resolved_by uuid references public.profiles(id) on delete set null,
  resolution_note text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  resolved_at timestamptz
);

create index platform_audit_logs_actor_id_idx on public.platform_audit_logs(actor_id);
create index platform_audit_logs_created_at_idx on public.platform_audit_logs(created_at desc);
create index platform_audit_logs_entity_idx on public.platform_audit_logs(entity_type, entity_id);
create index platform_reports_status_idx on public.platform_reports(status, created_at desc);
create index moderation_cases_status_idx on public.moderation_cases(status, created_at desc);

create trigger platform_settings_set_updated_at
  before update on public.platform_settings
  for each row execute function public.handle_updated_at();
create trigger platform_reports_set_updated_at
  before update on public.platform_reports
  for each row execute function public.handle_updated_at();
create trigger moderation_cases_set_updated_at
  before update on public.moderation_cases
  for each row execute function public.handle_updated_at();

-- =============================================================================
-- RLS: all platform-only data is restricted to authenticated platform admins.
-- Merchant users retain ownership visibility only where explicitly needed.
-- =============================================================================

alter table public.platform_roles enable row level security;
alter table public.platform_permissions enable row level security;
alter table public.platform_role_permissions enable row level security;
alter table public.platform_user_roles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.billing_plans enable row level security;
alter table public.billing_plan_features enable row level security;
alter table public.billing_plan_limits enable row level security;
alter table public.store_subscriptions enable row level security;
alter table public.subscription_events enable row level security;
alter table public.billing_invoices enable row level security;
alter table public.billing_invoice_line_items enable row level security;
alter table public.platform_settings enable row level security;
alter table public.platform_audit_logs enable row level security;
alter table public.platform_reports enable row level security;
alter table public.moderation_cases enable row level security;

alter table public.platform_roles force row level security;
alter table public.platform_permissions force row level security;
alter table public.platform_role_permissions force row level security;
alter table public.platform_user_roles force row level security;
alter table public.organizations force row level security;
alter table public.organization_members force row level security;
alter table public.billing_plans force row level security;
alter table public.billing_plan_features force row level security;
alter table public.billing_plan_limits force row level security;
alter table public.store_subscriptions force row level security;
alter table public.subscription_events force row level security;
alter table public.billing_invoices force row level security;
alter table public.billing_invoice_line_items force row level security;
alter table public.platform_settings force row level security;
alter table public.platform_audit_logs force row level security;
alter table public.platform_reports force row level security;
alter table public.moderation_cases force row level security;

create policy "platform_roles_admin_all" on public.platform_roles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "platform_permissions_admin_all" on public.platform_permissions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "platform_role_permissions_admin_all" on public.platform_role_permissions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "platform_user_roles_admin_all" on public.platform_user_roles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "organizations_select_member_or_admin" on public.organizations
  for select to authenticated using (
    public.is_admin()
    or owner_id = auth.uid()
    or exists (
      select 1 from public.organization_members om
      where om.organization_id = id and om.user_id = auth.uid()
    )
  );
create policy "organizations_admin_manage" on public.organizations
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "organization_members_select_member_or_admin" on public.organization_members
  for select to authenticated using (
    public.is_admin()
    or user_id = auth.uid()
    or exists (
      select 1 from public.organizations o
      where o.id = organization_id and o.owner_id = auth.uid()
    )
  );
create policy "organization_members_admin_manage" on public.organization_members
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "billing_plans_select_authenticated" on public.billing_plans
  for select to authenticated using (true);
create policy "billing_plans_admin_manage" on public.billing_plans
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "billing_plan_features_select_authenticated" on public.billing_plan_features
  for select to authenticated using (true);
create policy "billing_plan_features_admin_manage" on public.billing_plan_features
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "billing_plan_limits_select_authenticated" on public.billing_plan_limits
  for select to authenticated using (true);
create policy "billing_plan_limits_admin_manage" on public.billing_plan_limits
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "store_subscriptions_select_owner_or_admin" on public.store_subscriptions
  for select to authenticated using (
    public.is_admin() or public.is_store_owner(store_id)
  );
create policy "store_subscriptions_admin_manage" on public.store_subscriptions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "subscription_events_select_owner_or_admin" on public.subscription_events
  for select to authenticated using (
    public.is_admin()
    or exists (
      select 1 from public.store_subscriptions ss
      where ss.id = subscription_id and public.is_store_owner(ss.store_id)
    )
  );
create policy "subscription_events_admin_manage" on public.subscription_events
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "billing_invoices_select_owner_or_admin" on public.billing_invoices
  for select to authenticated using (
    public.is_admin() or public.is_store_owner(store_id)
  );
create policy "billing_invoices_admin_manage" on public.billing_invoices
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "billing_invoice_line_items_select_owner_or_admin" on public.billing_invoice_line_items
  for select to authenticated using (
    public.is_admin()
    or exists (
      select 1 from public.billing_invoices i
      where i.id = invoice_id and public.is_store_owner(i.store_id)
    )
  );
create policy "billing_invoice_line_items_admin_manage" on public.billing_invoice_line_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "platform_settings_select_admin" on public.platform_settings
  for select to authenticated using (public.is_admin());
create policy "platform_settings_admin_manage" on public.platform_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "platform_audit_logs_select_admin" on public.platform_audit_logs
  for select to authenticated using (public.is_admin());
create policy "platform_audit_logs_insert_admin" on public.platform_audit_logs
  for insert to authenticated with check (public.is_admin());
create policy "platform_reports_select_admin_or_reporter" on public.platform_reports
  for select to authenticated using (public.is_admin() or reporter_id = auth.uid());
create policy "platform_reports_insert_authenticated" on public.platform_reports
  for insert to authenticated with check (reporter_id = auth.uid());
create policy "platform_reports_admin_manage" on public.platform_reports
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "moderation_cases_admin_all" on public.moderation_cases
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Allow platform administrators to inspect existing operational logs.
create policy "integration_logs_select_admin" on public.integration_logs
  for select to authenticated using (public.is_admin());
create policy "store_app_logs_select_admin" on public.store_app_logs
  for select to authenticated using (public.is_admin());

grant select, insert, update, delete on
  public.platform_roles,
  public.platform_permissions,
  public.platform_role_permissions,
  public.platform_user_roles,
  public.organizations,
  public.organization_members,
  public.billing_plans,
  public.billing_plan_features,
  public.billing_plan_limits,
  public.store_subscriptions,
  public.subscription_events,
  public.billing_invoices,
  public.billing_invoice_line_items,
  public.platform_settings,
  public.platform_audit_logs,
  public.platform_reports,
  public.moderation_cases
to authenticated;
