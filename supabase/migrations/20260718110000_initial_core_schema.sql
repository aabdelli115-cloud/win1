-- WinMax initial core schema
-- Tables: profiles, stores, products, orders
-- Phase 1 — awaiting approval before apply

-- =============================================================================
-- Extensions
-- =============================================================================

create extension if not exists "pgcrypto";

-- =============================================================================
-- Enums
-- =============================================================================

create type public.user_role as enum (
  'admin',
  'merchant',
  'staff',
  'customer'
);

create type public.store_status as enum (
  'draft',
  'active',
  'paused',
  'suspended'
);

create type public.product_status as enum (
  'draft',
  'active',
  'archived'
);

create type public.order_status as enum (
  'pending',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded'
);

create type public.payment_method as enum (
  'cod',
  'cib',
  'edahabia',
  'bank_transfer'
);

create type public.payment_status as enum (
  'pending',
  'paid',
  'failed',
  'refunded'
);

-- =============================================================================
-- Utility functions
-- =============================================================================

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

comment on function public.handle_updated_at() is
  'Sets updated_at to current UTC timestamp on row update.';

-- =============================================================================
-- profiles
-- =============================================================================

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  role public.user_role not null default 'merchant',
  phone text,
  locale text not null default 'ar'
    check (locale in ('ar', 'fr', 'en')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint profiles_email_lowercase check (email = lower(email)),
  constraint profiles_email_format check (
    email ~* '^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$'
  )
);

comment on table public.profiles is
  'Extended user profile linked 1:1 with auth.users. Source of truth for WinMax roles.';

create index profiles_role_idx on public.profiles (role);
create index profiles_email_idx on public.profiles (email);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.handle_updated_at();

-- Auto-create profile when a Supabase Auth user registers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    lower(new.email),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    coalesce(
      (new.raw_user_meta_data ->> 'role')::public.user_role,
      'merchant'::public.user_role
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- =============================================================================
-- stores
-- =============================================================================

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete restrict,
  name text not null,
  slug text not null,
  description text,
  logo_url text,
  domain text,
  theme text not null default 'default',
  status public.store_status not null default 'draft',
  contact_email text,
  contact_phone text,
  wilaya text,
  address text,
  currency text not null default 'DZD'
    check (currency ~ '^[A-Z]{3}$'),
  timezone text not null default 'Africa/Algiers',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint stores_name_not_empty check (char_length(trim(name)) > 0),
  constraint stores_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint stores_slug_length check (char_length(slug) between 3 and 63),
  constraint stores_slug_unique unique (slug)
);

comment on table public.stores is
  'Merchant storefront. One owner per store in this migration; staff access comes in a future migration.';

create index stores_owner_id_idx on public.stores (owner_id);
create index stores_status_idx on public.stores (status);
create index stores_created_at_idx on public.stores (created_at desc);

create trigger stores_set_updated_at
  before update on public.stores
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- products
-- =============================================================================

create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  cover_image_url text,
  price_amount integer not null default 0
    check (price_amount >= 0),
  compare_at_price_amount integer
    check (compare_at_price_amount is null or compare_at_price_amount >= 0),
  sku text,
  inventory_quantity integer not null default 0
    check (inventory_quantity >= 0),
  status public.product_status not null default 'draft',
  images jsonb not null default '[]'::jsonb
    check (jsonb_typeof(images) = 'array'),
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint products_name_not_empty check (char_length(trim(name)) > 0),
  constraint products_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint products_store_slug_unique unique (store_id, slug)
);

comment on table public.products is
  'Store catalog item. Prices stored as whole DZD units (Algerian Dinar has no fractional coins in commerce).';

comment on column public.products.price_amount is
  'Price in whole DZD (e.g. 3900 = 3,900 DA).';

create index products_store_id_idx on public.products (store_id);
create index products_store_id_status_idx on public.products (store_id, status);
create index products_status_idx on public.products (status);
create index products_created_at_idx on public.products (created_at desc);
create index products_sku_idx on public.products (sku) where sku is not null;

create trigger products_set_updated_at
  before update on public.products
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- orders
-- =============================================================================

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete restrict,
  customer_id uuid references public.profiles (id) on delete set null,
  order_number text not null,
  status public.order_status not null default 'pending',
  payment_method public.payment_method,
  payment_status public.payment_status not null default 'pending',
  subtotal_amount integer not null default 0
    check (subtotal_amount >= 0),
  shipping_amount integer not null default 0
    check (shipping_amount >= 0),
  total_amount integer not null default 0
    check (total_amount >= 0),
  currency text not null default 'DZD'
    check (currency ~ '^[A-Z]{3}$'),
  customer_email text,
  customer_phone text,
  customer_name text,
  shipping_address jsonb not null default '{}'::jsonb
    check (jsonb_typeof(shipping_address) = 'object'),
  line_items jsonb not null default '[]'::jsonb
    check (jsonb_typeof(line_items) = 'array'),
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint orders_order_number_not_empty check (char_length(trim(order_number)) > 0),
  constraint orders_store_order_number_unique unique (store_id, order_number),
  constraint orders_total_coherent check (
    total_amount = subtotal_amount + shipping_amount
  ),
  constraint orders_customer_contact check (
    customer_id is not null
    or customer_email is not null
    or customer_phone is not null
  )
);

comment on table public.orders is
  'Store order header. Line items stored as JSONB until a dedicated order_items table is added.';

comment on column public.orders.line_items is
  'Array of items: [{ "product_id": "uuid", "name": "...", "quantity": 1, "unit_price_amount": 3900, "total_amount": 3900 }]';

create index orders_store_id_idx on public.orders (store_id);
create index orders_customer_id_idx on public.orders (customer_id) where customer_id is not null;
create index orders_store_id_status_idx on public.orders (store_id, status);
create index orders_status_idx on public.orders (status);
create index orders_created_at_idx on public.orders (created_at desc);
create index orders_payment_status_idx on public.orders (payment_status);

create trigger orders_set_updated_at
  before update on public.orders
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- RLS helper functions (security definer, stable)
-- =============================================================================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'::public.user_role
  );
$$;

create or replace function public.is_store_owner(p_store_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.stores
    where id = p_store_id
      and owner_id = (select auth.uid())
  );
$$;

create or replace function public.owns_product(p_product_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.products p
    inner join public.stores s on s.id = p.store_id
    where p.id = p_product_id
      and s.owner_id = (select auth.uid())
  );
$$;

-- =============================================================================
-- Row Level Security — profiles
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.profiles force row level security;

create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()));

create policy "profiles_select_admin"
  on public.profiles
  for select
  to authenticated
  using (public.is_admin());

create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "profiles_update_admin"
  on public.profiles
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Inserts handled by handle_new_user trigger (security definer)
-- Deletes cascade from auth.users

-- =============================================================================
-- Row Level Security — stores
-- =============================================================================

alter table public.stores enable row level security;
alter table public.stores force row level security;

create policy "stores_select_public_active"
  on public.stores
  for select
  to anon, authenticated
  using (status = 'active'::public.store_status);

create policy "stores_select_owner"
  on public.stores
  for select
  to authenticated
  using (owner_id = (select auth.uid()));

create policy "stores_select_admin"
  on public.stores
  for select
  to authenticated
  using (public.is_admin());

create policy "stores_insert_merchant"
  on public.stores
  for insert
  to authenticated
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.profiles
      where id = (select auth.uid())
        and role in ('merchant'::public.user_role, 'admin'::public.user_role)
    )
  );

create policy "stores_update_owner"
  on public.stores
  for update
  to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "stores_update_admin"
  on public.stores
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "stores_delete_owner"
  on public.stores
  for delete
  to authenticated
  using (owner_id = (select auth.uid()));

create policy "stores_delete_admin"
  on public.stores
  for delete
  to authenticated
  using (public.is_admin());

-- =============================================================================
-- Row Level Security — products
-- =============================================================================

alter table public.products enable row level security;
alter table public.products force row level security;

create policy "products_select_public_active"
  on public.products
  for select
  to anon, authenticated
  using (
    status = 'active'::public.product_status
    and exists (
      select 1 from public.stores s
      where s.id = products.store_id
        and s.status = 'active'::public.store_status
    )
  );

create policy "products_select_owner"
  on public.products
  for select
  to authenticated
  using (public.is_store_owner(store_id));

create policy "products_select_admin"
  on public.products
  for select
  to authenticated
  using (public.is_admin());

create policy "products_insert_owner"
  on public.products
  for insert
  to authenticated
  with check (public.is_store_owner(store_id));

create policy "products_update_owner"
  on public.products
  for update
  to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "products_delete_owner"
  on public.products
  for delete
  to authenticated
  using (public.is_store_owner(store_id));

create policy "products_manage_admin"
  on public.products
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- =============================================================================
-- Row Level Security — orders
-- =============================================================================

alter table public.orders enable row level security;
alter table public.orders force row level security;

create policy "orders_select_owner"
  on public.orders
  for select
  to authenticated
  using (public.is_store_owner(store_id));

create policy "orders_select_customer"
  on public.orders
  for select
  to authenticated
  using (customer_id = (select auth.uid()));

create policy "orders_select_admin"
  on public.orders
  for select
  to authenticated
  using (public.is_admin());

create policy "orders_insert_customer"
  on public.orders
  for insert
  to authenticated
  with check (
    customer_id = (select auth.uid())
    and exists (
      select 1 from public.stores s
      where s.id = orders.store_id
        and s.status = 'active'::public.store_status
    )
  );

create policy "orders_insert_owner"
  on public.orders
  for insert
  to authenticated
  with check (public.is_store_owner(store_id));

create policy "orders_update_owner"
  on public.orders
  for update
  to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "orders_update_admin"
  on public.orders
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- No delete policy: orders are cancelled via status, not hard-deleted

-- =============================================================================
-- Grants
-- =============================================================================

grant usage on schema public to anon, authenticated;

grant select on public.profiles to authenticated;
grant update on public.profiles to authenticated;

grant select on public.stores to anon, authenticated;
grant insert, update, delete on public.stores to authenticated;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

grant select, insert, update on public.orders to authenticated;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_store_owner(uuid) to authenticated;
grant execute on function public.owns_product(uuid) to authenticated;
