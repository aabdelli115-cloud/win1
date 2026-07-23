-- WinMax landing pages module — page builder, revisions, media, global components

-- =============================================================================
-- Enums
-- =============================================================================

create type public.landing_page_status as enum (
  'draft',
  'published',
  'scheduled',
  'unpublished'
);

create type public.landing_global_component_type as enum (
  'header',
  'footer',
  'announcement_bar',
  'sticky_buy_button',
  'floating_whatsapp'
);

-- =============================================================================
-- landing_pages
-- =============================================================================

create table public.landing_pages (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  slug text not null,
  status public.landing_page_status not null default 'draft',
  document jsonb not null default '{"version":1,"sections":[]}'::jsonb,
  seo jsonb not null default '{}'::jsonb,
  view_count bigint not null default 0,
  scheduled_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint landing_pages_store_slug_unique unique (store_id, slug),
  constraint landing_pages_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create index landing_pages_store_id_idx on public.landing_pages (store_id);
create index landing_pages_status_idx on public.landing_pages (store_id, status);
create index landing_pages_created_at_idx on public.landing_pages (store_id, created_at desc);

create trigger landing_pages_set_updated_at
  before update on public.landing_pages
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- landing_page_revisions
-- =============================================================================

create table public.landing_page_revisions (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.landing_pages (id) on delete cascade,
  store_id uuid not null references public.stores (id) on delete cascade,
  label text not null default 'Auto save',
  document jsonb not null,
  seo jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create index landing_page_revisions_page_id_idx
  on public.landing_page_revisions (page_id, created_at desc);

-- =============================================================================
-- landing_page_saved_sections
-- =============================================================================

create table public.landing_page_saved_sections (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  section jsonb not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index landing_page_saved_sections_store_id_idx
  on public.landing_page_saved_sections (store_id, created_at desc);

create trigger landing_page_saved_sections_set_updated_at
  before update on public.landing_page_saved_sections
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- landing_page_global_components
-- =============================================================================

create table public.landing_page_global_components (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  component_type public.landing_global_component_type not null,
  enabled boolean not null default true,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint landing_page_global_components_store_type_unique
    unique (store_id, component_type)
);

create index landing_page_global_components_store_id_idx
  on public.landing_page_global_components (store_id);

create trigger landing_page_global_components_set_updated_at
  before update on public.landing_page_global_components
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- landing_page_media_folders
-- =============================================================================

create table public.landing_page_media_folders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  parent_id uuid references public.landing_page_media_folders (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index landing_page_media_folders_store_id_idx
  on public.landing_page_media_folders (store_id);

create trigger landing_page_media_folders_set_updated_at
  before update on public.landing_page_media_folders
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- landing_page_media
-- =============================================================================

create table public.landing_page_media (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  folder_id uuid references public.landing_page_media_folders (id) on delete set null,
  name text not null,
  storage_path text not null,
  url text not null,
  alt_text text,
  mime_type text not null,
  size_bytes bigint not null default 0,
  width integer,
  height integer,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index landing_page_media_store_id_idx
  on public.landing_page_media (store_id, created_at desc);

create index landing_page_media_folder_id_idx
  on public.landing_page_media (folder_id);

create trigger landing_page_media_set_updated_at
  before update on public.landing_page_media
  for each row
  execute function public.handle_updated_at();

-- =============================================================================
-- View count RPC (public increment)
-- =============================================================================

create or replace function public.increment_landing_page_view(p_page_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.landing_pages
  set view_count = view_count + 1
  where id = p_page_id
    and status in ('published', 'scheduled')
    and (
      status = 'published'
      or (status = 'scheduled' and scheduled_at is not null and scheduled_at <= timezone('utc', now()))
    );
end;
$$;

grant execute on function public.increment_landing_page_view(uuid) to anon, authenticated;

-- =============================================================================
-- RLS — landing_pages
-- =============================================================================

alter table public.landing_pages enable row level security;
alter table public.landing_pages force row level security;

create policy "landing_pages_select_public"
  on public.landing_pages
  for select
  to anon, authenticated
  using (
    status = 'published'
    or (
      status = 'scheduled'
      and scheduled_at is not null
      and scheduled_at <= timezone('utc', now())
    )
  );

create policy "landing_pages_select_owner"
  on public.landing_pages
  for select
  to authenticated
  using (public.is_store_owner(store_id));

create policy "landing_pages_select_admin"
  on public.landing_pages
  for select
  to authenticated
  using (public.is_admin());

create policy "landing_pages_insert_owner"
  on public.landing_pages
  for insert
  to authenticated
  with check (public.is_store_owner(store_id));

create policy "landing_pages_update_owner"
  on public.landing_pages
  for update
  to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "landing_pages_delete_owner"
  on public.landing_pages
  for delete
  to authenticated
  using (public.is_store_owner(store_id));

create policy "landing_pages_manage_admin"
  on public.landing_pages
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- =============================================================================
-- RLS — landing_page_revisions
-- =============================================================================

alter table public.landing_page_revisions enable row level security;
alter table public.landing_page_revisions force row level security;

create policy "landing_page_revisions_select_owner"
  on public.landing_page_revisions
  for select
  to authenticated
  using (public.is_store_owner(store_id));

create policy "landing_page_revisions_insert_owner"
  on public.landing_page_revisions
  for insert
  to authenticated
  with check (public.is_store_owner(store_id));

create policy "landing_page_revisions_delete_owner"
  on public.landing_page_revisions
  for delete
  to authenticated
  using (public.is_store_owner(store_id));

create policy "landing_page_revisions_select_admin"
  on public.landing_page_revisions
  for select
  to authenticated
  using (public.is_admin());

-- =============================================================================
-- RLS — saved sections, global components, media folders, media
-- =============================================================================

alter table public.landing_page_saved_sections enable row level security;
alter table public.landing_page_saved_sections force row level security;

create policy "landing_page_saved_sections_owner"
  on public.landing_page_saved_sections
  for all
  to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "landing_page_saved_sections_admin"
  on public.landing_page_saved_sections
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

alter table public.landing_page_global_components enable row level security;
alter table public.landing_page_global_components force row level security;

create policy "landing_page_global_components_owner"
  on public.landing_page_global_components
  for all
  to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "landing_page_global_components_admin"
  on public.landing_page_global_components
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

alter table public.landing_page_media_folders enable row level security;
alter table public.landing_page_media_folders force row level security;

create policy "landing_page_media_folders_owner"
  on public.landing_page_media_folders
  for all
  to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "landing_page_media_folders_admin"
  on public.landing_page_media_folders
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

alter table public.landing_page_media enable row level security;
alter table public.landing_page_media force row level security;

create policy "landing_page_media_owner"
  on public.landing_page_media
  for all
  to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "landing_page_media_admin"
  on public.landing_page_media
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert, update, delete on public.landing_pages to authenticated;
grant select, insert, delete on public.landing_page_revisions to authenticated;
grant select, insert, update, delete on public.landing_page_saved_sections to authenticated;
grant select, insert, update, delete on public.landing_page_global_components to authenticated;
grant select, insert, update, delete on public.landing_page_media_folders to authenticated;
grant select, insert, update, delete on public.landing_page_media to authenticated;

-- =============================================================================
-- Storage bucket — page builder assets
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'page-assets',
  'page-assets',
  true,
  10485760,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "page_assets_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'page-assets');

create policy "page_assets_owner_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'page-assets'
    and (storage.foldername(name))[1] in (
      select s.id::text
      from public.stores s
      where s.owner_id = auth.uid()
    )
  );

create policy "page_assets_owner_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'page-assets'
    and (storage.foldername(name))[1] in (
      select s.id::text
      from public.stores s
      where s.owner_id = auth.uid()
    )
  );

create policy "page_assets_owner_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'page-assets'
    and (storage.foldername(name))[1] in (
      select s.id::text
      from public.stores s
      where s.owner_id = auth.uid()
    )
  );
