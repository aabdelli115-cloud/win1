-- WinMax store settings module — extended merchant configuration per store

-- =============================================================================
-- store_settings (1:1 with stores)
-- =============================================================================

create table public.store_settings (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null unique references public.stores (id) on delete cascade,
  favicon_url text,
  cover_image_url text,
  language text not null default 'ar'
    check (language in ('ar', 'fr', 'en')),
  date_format text not null default 'dd/MM/yyyy'
    check (date_format in ('dd/MM/yyyy', 'MM/dd/yyyy', 'yyyy-MM-dd')),
  company_name text,
  tax_number text,
  business_address text,
  country text default 'DZ',
  city text,
  postal_code text,
  facebook_url text,
  instagram_url text,
  tiktok_url text,
  youtube_url text,
  whatsapp_url text,
  meta_title text,
  meta_description text,
  default_social_image_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.store_settings is
  'Extended store configuration. Core identity fields remain on public.stores.';

create index store_settings_store_id_idx on public.store_settings (store_id);

create trigger store_settings_set_updated_at
  before update on public.store_settings
  for each row
  execute function public.handle_updated_at();

-- Backfill settings rows for existing stores
insert into public.store_settings (store_id)
select s.id
from public.stores s
where not exists (
  select 1 from public.store_settings ss where ss.store_id = s.id
);

-- Auto-create settings row when a store is created
create or replace function public.handle_new_store_settings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.store_settings (store_id)
  values (new.id)
  on conflict (store_id) do nothing;
  return new;
end;
$$;

create trigger stores_create_settings
  after insert on public.stores
  for each row
  execute function public.handle_new_store_settings();

-- =============================================================================
-- RLS — store_settings
-- =============================================================================

alter table public.store_settings enable row level security;
alter table public.store_settings force row level security;

create policy "store_settings_select_owner"
  on public.store_settings
  for select
  to authenticated
  using (public.is_store_owner(store_id));

create policy "store_settings_insert_owner"
  on public.store_settings
  for insert
  to authenticated
  with check (public.is_store_owner(store_id));

create policy "store_settings_update_owner"
  on public.store_settings
  for update
  to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "store_settings_select_admin"
  on public.store_settings
  for select
  to authenticated
  using (public.is_admin());

grant select, insert, update on public.store_settings to authenticated;

-- =============================================================================
-- Storage bucket — store branding assets
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'store-assets',
  'store-assets',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/x-icon', 'image/vnd.microsoft.icon']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "store_assets_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'store-assets');

create policy "store_assets_owner_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'store-assets'
    and (storage.foldername(name))[1] in (
      select s.id::text
      from public.stores s
      where s.owner_id = auth.uid()
    )
  );

create policy "store_assets_owner_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'store-assets'
    and (storage.foldername(name))[1] in (
      select s.id::text
      from public.stores s
      where s.owner_id = auth.uid()
    )
  );

create policy "store_assets_owner_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'store-assets'
    and (storage.foldername(name))[1] in (
      select s.id::text
      from public.stores s
      where s.owner_id = auth.uid()
    )
  );
