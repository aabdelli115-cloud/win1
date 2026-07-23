-- WinMax Theme Builder — per-store theme configurations with JSON config

-- =============================================================================
-- store_themes
-- =============================================================================

create table public.store_themes (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  slug text not null,
  is_active boolean not null default false,
  is_system boolean not null default false,
  preset text
    check (preset is null or preset in (
      'modern', 'minimal', 'luxury', 'fashion', 'electronics', 'home', 'beauty', 'kids', 'default'
    )),
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint store_themes_store_slug_unique unique (store_id, slug),
  constraint store_themes_config_is_object check (jsonb_typeof(config) = 'object')
);

comment on table public.store_themes is
  'Store theme configurations. One active theme per store; supports multiple themes for future use.';

create index store_themes_store_id_idx on public.store_themes (store_id);
create index store_themes_store_active_idx on public.store_themes (store_id, is_active);

create unique index store_themes_one_active_per_store
  on public.store_themes (store_id)
  where is_active = true;

create trigger store_themes_set_updated_at
  before update on public.store_themes
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- Auto-provision default theme for new stores
-- =============================================================================

create or replace function public.handle_new_store_theme()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.store_themes (store_id, name, slug, is_active, is_system, preset, config)
  values (
    new.id,
    'Default Theme',
    'default',
    true,
    true,
    coalesce(nullif(new.theme, ''), 'default'),
    '{}'::jsonb
  )
  on conflict (store_id, slug) do nothing;
  return new;
end;
$$;

create trigger stores_create_default_theme
  after insert on public.stores
  for each row
  execute function public.handle_new_store_theme();

-- Backfill default themes for existing stores
insert into public.store_themes (store_id, name, slug, is_active, is_system, preset, config)
select
  s.id,
  'Default Theme',
  'default',
  true,
  true,
  case
    when s.theme in ('modern', 'minimal', 'luxury', 'fashion', 'electronics', 'home', 'beauty', 'kids', 'default')
      then s.theme
    else 'default'
  end,
  '{}'::jsonb
from public.stores s
where not exists (
  select 1 from public.store_themes st where st.store_id = s.id
);

-- =============================================================================
-- Sync stores.theme when active theme changes
-- =============================================================================

create or replace function public.sync_store_active_theme()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.is_active = true and (tg_op = 'INSERT' or old.is_active is distinct from new.is_active) then
    update public.stores
    set theme = coalesce(new.preset, new.slug)
    where id = new.store_id;
  end if;
  return new;
end;
$$;

create trigger store_themes_sync_active
  after insert or update of is_active, preset, slug on public.store_themes
  for each row
  when (new.is_active = true)
  execute function public.sync_store_active_theme();

-- =============================================================================
-- RLS — store_themes
-- =============================================================================

alter table public.store_themes enable row level security;
alter table public.store_themes force row level security;

create policy "store_themes_select_owner"
  on public.store_themes
  for select
  to authenticated
  using (public.is_store_owner(store_id));

create policy "store_themes_select_admin"
  on public.store_themes
  for select
  to authenticated
  using (public.is_admin());

create policy "store_themes_select_public_active"
  on public.store_themes
  for select
  to anon, authenticated
  using (
    is_active = true
    and exists (
      select 1 from public.stores s
      where s.id = store_themes.store_id
        and s.status = 'active'
    )
  );

create policy "store_themes_insert_owner"
  on public.store_themes
  for insert
  to authenticated
  with check (public.is_store_owner(store_id));

create policy "store_themes_update_owner"
  on public.store_themes
  for update
  to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "store_themes_delete_owner"
  on public.store_themes
  for delete
  to authenticated
  using (public.is_store_owner(store_id) and is_system = false);

grant select, insert, update, delete on public.store_themes to authenticated;
grant select on public.store_themes to anon;

-- =============================================================================
-- Storage — theme assets bucket
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'theme-assets',
  'theme-assets',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon']
)
on conflict (id) do nothing;

create policy "theme_assets_select_public"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'theme-assets');

create policy "theme_assets_insert_owner"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'theme-assets'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and public.is_store_owner(((storage.foldername(name))[1])::uuid)
  );

create policy "theme_assets_update_owner"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'theme-assets'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and public.is_store_owner(((storage.foldername(name))[1])::uuid)
  )
  with check (
    bucket_id = 'theme-assets'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and public.is_store_owner(((storage.foldername(name))[1])::uuid)
  );

create policy "theme_assets_delete_owner"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'theme-assets'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and public.is_store_owner(((storage.foldername(name))[1])::uuid)
  );
