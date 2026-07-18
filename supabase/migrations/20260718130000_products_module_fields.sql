-- WinMax products module — extended catalog fields, variants JSON, storage

-- =============================================================================
-- Product columns
-- =============================================================================

alter table public.products
  add column if not exists short_description text,
  add column if not exists brand text,
  add column if not exists category text,
  add column if not exists tags text[] not null default '{}'::text[],
  add column if not exists cost_price_amount integer
    check (cost_price_amount is null or cost_price_amount >= 0),
  add column if not exists barcode text,
  add column if not exists track_inventory boolean not null default true,
  add column if not exists low_stock_threshold integer not null default 5
    check (low_stock_threshold >= 0),
  add column if not exists seo_title text,
  add column if not exists seo_description text,
  add column if not exists published_at timestamptz,
  add column if not exists variants jsonb not null default '{"options":[],"combinations":[]}'::jsonb
    check (jsonb_typeof(variants) = 'object');

comment on column public.products.short_description is
  'Brief product summary shown in listings and cards.';

comment on column public.products.cost_price_amount is
  'Merchant cost in whole DZD for profit preview.';

comment on column public.products.variants is
  'Variant options and generated combinations. Shape: { options, combinations }.';

comment on column public.products.published_at is
  'When status becomes active, or scheduled publish timestamp.';

create index if not exists products_store_id_category_idx
  on public.products (store_id, category)
  where category is not null;

create index if not exists products_store_id_name_idx
  on public.products (store_id, name);

create index if not exists products_tags_gin_idx
  on public.products using gin (tags);

-- =============================================================================
-- Storage bucket for product images
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "product_images_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'product-images');

create policy "product_images_owner_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] in (
      select s.id::text
      from public.stores s
      where s.owner_id = auth.uid()
    )
  );

create policy "product_images_owner_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] in (
      select s.id::text
      from public.stores s
      where s.owner_id = auth.uid()
    )
  );

create policy "product_images_owner_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] in (
      select s.id::text
      from public.stores s
      where s.owner_id = auth.uid()
    )
  );
