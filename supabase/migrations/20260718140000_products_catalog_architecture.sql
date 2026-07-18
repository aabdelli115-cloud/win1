-- WinMax products module — scalable catalog architecture
-- Forward-compatible tables for collections, types, vendors, brands, attributes,
-- media, inventory locations, cost history, SEO, and AI metadata.
-- Application code may still use products.images JSONB during Phase 1.

-- =============================================================================
-- Enums
-- =============================================================================

create type public.product_media_type as enum (
  'image',
  'video',
  'image_360'
);

create type public.product_attribute_value_type as enum (
  'text',
  'number',
  'boolean',
  'select',
  'multiselect'
);

create type public.collection_type as enum (
  'manual',
  'smart'
);

-- =============================================================================
-- Catalog entities (store-scoped)
-- =============================================================================

create table public.product_types (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint product_types_name_not_empty check (char_length(trim(name)) > 0),
  constraint product_types_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint product_types_store_slug_unique unique (store_id, slug)
);

comment on table public.product_types is
  'Product templates (e.g. Physical, Digital, Subscription). Drives attribute schemas.';

create table public.vendors (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  slug text not null,
  email text,
  phone text,
  website_url text,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint vendors_name_not_empty check (char_length(trim(name)) > 0),
  constraint vendors_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint vendors_store_slug_unique unique (store_id, slug)
);

comment on table public.vendors is
  'Suppliers and dropship partners linked to products.';

create table public.brands (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  slug text not null,
  logo_url text,
  description text,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint brands_name_not_empty check (char_length(trim(name)) > 0),
  constraint brands_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint brands_store_slug_unique unique (store_id, slug)
);

comment on table public.brands is
  'Normalized brand catalog. products.brand text remains for legacy display.';

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  image_url text,
  collection_type public.collection_type not null default 'manual',
  sort_order integer not null default 0,
  rules jsonb not null default '{}'::jsonb
    check (jsonb_typeof(rules) = 'object'),
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint collections_name_not_empty check (char_length(trim(name)) > 0),
  constraint collections_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint collections_store_slug_unique unique (store_id, slug)
);

comment on table public.collections is
  'Manual or smart product groupings for merchandising and storefront navigation.';

create table public.product_attributes (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  product_type_id uuid references public.product_types (id) on delete set null,
  name text not null,
  slug text not null,
  value_type public.product_attribute_value_type not null default 'text',
  options jsonb not null default '[]'::jsonb
    check (jsonb_typeof(options) in ('array', 'object')),
  sort_order integer not null default 0,
  is_filterable boolean not null default false,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint product_attributes_name_not_empty check (char_length(trim(name)) > 0),
  constraint product_attributes_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint product_attributes_store_slug_unique unique (store_id, slug)
);

comment on table public.product_attributes is
  'Extensible attribute definitions (material, weight, care instructions, etc.).';

-- =============================================================================
-- Product extensions
-- =============================================================================

alter table public.products
  add column if not exists vendor_id uuid references public.vendors (id) on delete set null,
  add column if not exists brand_id uuid references public.brands (id) on delete set null,
  add column if not exists product_type_id uuid references public.product_types (id) on delete set null,
  add column if not exists is_low_stock boolean generated always as (
    track_inventory
    and inventory_quantity > 0
    and inventory_quantity <= low_stock_threshold
  ) stored;

comment on column public.products.vendor_id is
  'Optional FK to vendors. products metadata may hold vendor text until migrated.';

comment on column public.products.brand_id is
  'Optional FK to brands. products.brand text remains for quick entry and search.';

comment on column public.products.product_type_id is
  'Optional product type driving attribute schema.';

create index if not exists products_vendor_id_idx
  on public.products (vendor_id)
  where vendor_id is not null;

create index if not exists products_brand_id_idx
  on public.products (brand_id)
  where brand_id is not null;

create index if not exists products_product_type_id_idx
  on public.products (product_type_id)
  where product_type_id is not null;

create index if not exists products_store_id_is_low_stock_idx
  on public.products (store_id, is_low_stock)
  where is_low_stock = true;

-- =============================================================================
-- Junction & detail tables
-- =============================================================================

create table public.product_collections (
  product_id uuid not null references public.products (id) on delete cascade,
  collection_id uuid not null references public.collections (id) on delete cascade,
  position integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),

  primary key (product_id, collection_id)
);

comment on table public.product_collections is
  'Many-to-many product ↔ collection membership with manual sort order.';

create table public.product_attribute_values (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  attribute_id uuid not null references public.product_attributes (id) on delete cascade,
  value_text text,
  value_number numeric,
  value_boolean boolean,
  value_json jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint product_attribute_values_product_attribute_unique
    unique (product_id, attribute_id)
);

comment on table public.product_attribute_values is
  'Per-product attribute values. Typed columns support indexing and filters.';

create table public.product_media (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  product_id uuid references public.products (id) on delete cascade,
  variant_combination_id text,
  media_type public.product_media_type not null default 'image',
  url text not null,
  storage_path text,
  alt text,
  position integer not null default 0,
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  is_cover boolean not null default false,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint product_media_url_not_empty check (char_length(trim(url)) > 0)
);

comment on table public.product_media is
  'Normalized media assets. Supports images, video, and 360° for future storefront.';

comment on column public.product_media.variant_combination_id is
  'Links media to a variant combination id from products.variants JSONB.';

create index product_media_product_id_position_idx
  on public.product_media (product_id, position)
  where product_id is not null;

create index product_media_store_id_idx
  on public.product_media (store_id);

create table public.inventory_locations (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  slug text not null,
  address jsonb not null default '{}'::jsonb
    check (jsonb_typeof(address) = 'object'),
  is_default boolean not null default false,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint inventory_locations_name_not_empty check (char_length(trim(name)) > 0),
  constraint inventory_locations_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint inventory_locations_store_slug_unique unique (store_id, slug)
);

comment on table public.inventory_locations is
  'Multi-location inventory (warehouses, retail, dropship).';

create table public.product_inventory_levels (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  location_id uuid not null references public.inventory_locations (id) on delete cascade,
  variant_combination_id text,
  quantity integer not null default 0 check (quantity >= 0),
  reserved_quantity integer not null default 0 check (reserved_quantity >= 0),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint product_inventory_levels_unique
    unique (product_id, location_id, variant_combination_id)
);

comment on table public.product_inventory_levels is
  'Per-location stock levels. variant_combination_id null = base product.';

create table public.product_cost_history (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  cost_amount integer not null check (cost_amount >= 0),
  currency text not null default 'DZD' check (currency ~ '^[A-Z]{3}$'),
  recorded_at timestamptz not null default timezone('utc', now()),
  source text not null default 'manual',
  note text,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object')
);

comment on table public.product_cost_history is
  'Append-only cost changes for profit analytics and supplier reconciliation.';

create index product_cost_history_product_id_recorded_at_idx
  on public.product_cost_history (product_id, recorded_at desc);

create table public.product_seo (
  product_id uuid primary key references public.products (id) on delete cascade,
  title text,
  description text,
  og_title text,
  og_description text,
  og_image_url text,
  canonical_url text,
  robots text,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.product_seo is
  'Extended SEO fields. products.seo_title/description remain for quick editor access.';

create table public.product_ai_metadata (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  field_key text not null,
  model text,
  prompt_hash text,
  generated_at timestamptz not null default timezone('utc', now()),
  confidence numeric check (confidence is null or (confidence >= 0 and confidence <= 1)),
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),

  constraint product_ai_metadata_product_field_unique unique (product_id, field_key)
);

comment on table public.product_ai_metadata is
  'AI generation audit trail (descriptions, SEO, image enhancement, translations).';

-- =============================================================================
-- updated_at triggers
-- =============================================================================

create trigger product_types_set_updated_at
  before update on public.product_types
  for each row execute function public.handle_updated_at();

create trigger vendors_set_updated_at
  before update on public.vendors
  for each row execute function public.handle_updated_at();

create trigger brands_set_updated_at
  before update on public.brands
  for each row execute function public.handle_updated_at();

create trigger collections_set_updated_at
  before update on public.collections
  for each row execute function public.handle_updated_at();

create trigger product_attributes_set_updated_at
  before update on public.product_attributes
  for each row execute function public.handle_updated_at();

create trigger product_attribute_values_set_updated_at
  before update on public.product_attribute_values
  for each row execute function public.handle_updated_at();

create trigger product_media_set_updated_at
  before update on public.product_media
  for each row execute function public.handle_updated_at();

create trigger inventory_locations_set_updated_at
  before update on public.inventory_locations
  for each row execute function public.handle_updated_at();

create trigger product_seo_set_updated_at
  before update on public.product_seo
  for each row execute function public.handle_updated_at();

-- =============================================================================
-- Row Level Security
-- =============================================================================

alter table public.product_types enable row level security;
alter table public.vendors enable row level security;
alter table public.brands enable row level security;
alter table public.collections enable row level security;
alter table public.product_attributes enable row level security;
alter table public.product_collections enable row level security;
alter table public.product_attribute_values enable row level security;
alter table public.product_media enable row level security;
alter table public.inventory_locations enable row level security;
alter table public.product_inventory_levels enable row level security;
alter table public.product_cost_history enable row level security;
alter table public.product_seo enable row level security;
alter table public.product_ai_metadata enable row level security;

-- Store-scoped catalog tables
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'product_types', 'vendors', 'brands', 'collections',
    'product_attributes', 'inventory_locations'
  ]
  loop
    execute format(
      'create policy %I on public.%I for select to authenticated using (public.is_store_owner(store_id))',
      tbl || '_select_owner', tbl
    );
    execute format(
      'create policy %I on public.%I for all to authenticated using (public.is_store_owner(store_id)) with check (public.is_store_owner(store_id))',
      tbl || '_manage_owner', tbl
    );
    execute format(
      'create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      tbl || '_manage_admin', tbl
    );
  end loop;
end $$;

-- Public read for active store collections (storefront future)
create policy "collections_select_public"
  on public.collections
  for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.stores s
      where s.id = collections.store_id
        and s.status = 'active'::public.store_status
    )
  );

-- Product-linked tables (via owns_product / store ownership)
create policy "product_collections_select_owner"
  on public.product_collections
  for select to authenticated
  using (public.owns_product(product_id));

create policy "product_collections_manage_owner"
  on public.product_collections
  for all to authenticated
  using (public.owns_product(product_id))
  with check (public.owns_product(product_id));

create policy "product_attribute_values_select_owner"
  on public.product_attribute_values
  for select to authenticated
  using (public.owns_product(product_id));

create policy "product_attribute_values_manage_owner"
  on public.product_attribute_values
  for all to authenticated
  using (public.owns_product(product_id))
  with check (public.owns_product(product_id));

create policy "product_media_select_public"
  on public.product_media
  for select to anon, authenticated
  using (
    product_id is not null
    and exists (
      select 1 from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_media.product_id
        and p.status = 'active'::public.product_status
        and s.status = 'active'::public.store_status
    )
  );

create policy "product_media_select_owner"
  on public.product_media
  for select to authenticated
  using (public.is_store_owner(store_id));

create policy "product_media_manage_owner"
  on public.product_media
  for all to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "product_inventory_levels_select_owner"
  on public.product_inventory_levels
  for select to authenticated
  using (public.owns_product(product_id));

create policy "product_inventory_levels_manage_owner"
  on public.product_inventory_levels
  for all to authenticated
  using (public.owns_product(product_id))
  with check (public.owns_product(product_id));

create policy "product_cost_history_select_owner"
  on public.product_cost_history
  for select to authenticated
  using (public.owns_product(product_id));

create policy "product_cost_history_insert_owner"
  on public.product_cost_history
  for insert to authenticated
  with check (public.owns_product(product_id));

create policy "product_seo_select_public"
  on public.product_seo
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_seo.product_id
        and p.status = 'active'::public.product_status
        and s.status = 'active'::public.store_status
    )
  );

create policy "product_seo_manage_owner"
  on public.product_seo
  for all to authenticated
  using (public.owns_product(product_id))
  with check (public.owns_product(product_id));

create policy "product_ai_metadata_select_owner"
  on public.product_ai_metadata
  for select to authenticated
  using (public.owns_product(product_id));

create policy "product_ai_metadata_manage_owner"
  on public.product_ai_metadata
  for all to authenticated
  using (public.owns_product(product_id))
  with check (public.owns_product(product_id));

-- Grants
grant select on public.product_types, public.vendors, public.brands,
  public.collections, public.product_attributes, public.product_collections,
  public.product_attribute_values, public.product_media, public.inventory_locations,
  public.product_inventory_levels, public.product_cost_history, public.product_seo,
  public.product_ai_metadata
  to anon, authenticated;

grant insert, update, delete on public.product_types, public.vendors, public.brands,
  public.collections, public.product_attributes, public.product_collections,
  public.product_attribute_values, public.product_media, public.inventory_locations,
  public.product_inventory_levels, public.product_cost_history, public.product_seo,
  public.product_ai_metadata
  to authenticated;
