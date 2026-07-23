-- WinMax SEO Suite — global store SEO, page SEO, redirects, custom pages, broken links

-- =============================================================================
-- store_seo (1:1 with stores — extended SEO configuration)
-- =============================================================================

create table public.store_seo (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null unique references public.stores (id) on delete cascade,
  canonical_domain text,
  default_keywords text[] not null default '{}'::text[],
  brand_name text,
  robots_txt text,
  robots_rules jsonb not null default '[]'::jsonb
    check (jsonb_typeof(robots_rules) = 'array'),
  sitemap_config jsonb not null default '{
    "includeProducts": true,
    "includeCollections": true,
    "includeCategories": true,
    "includePages": true,
    "includeImages": true,
    "includeBlog": true,
    "changefreq": "weekly",
    "priority": 0.8
  }'::jsonb
    check (jsonb_typeof(sitemap_config) = 'object'),
  structured_data jsonb not null default '{
    "organization": true,
    "website": true,
    "product": true,
    "article": false,
    "breadcrumb": true,
    "faq": false,
    "review": false,
    "localBusiness": false
  }'::jsonb
    check (jsonb_typeof(structured_data) = 'object'),
  search_console_verification_token text,
  search_console_status text not null default 'pending'
    check (search_console_status in ('pending', 'verified', 'failed')),
  twitter_site text,
  default_twitter_card text not null default 'summary_large_image'
    check (default_twitter_card in ('summary', 'summary_large_image', 'app', 'player')),
  last_scan_at timestamptz,
  scan_cache jsonb not null default '{}'::jsonb
    check (jsonb_typeof(scan_cache) = 'object'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.store_seo is
  'Extended SEO configuration per store. Basic meta fields remain on store_settings.';

create index store_seo_store_id_idx on public.store_seo (store_id);

create trigger store_seo_set_updated_at
  before update on public.store_seo
  for each row execute function public.handle_updated_at();

-- Backfill for existing stores
insert into public.store_seo (store_id)
select s.id
from public.stores s
where not exists (
  select 1 from public.store_seo ss where ss.store_id = s.id
);

create or replace function public.handle_new_store_seo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.store_seo (store_id)
  values (new.id)
  on conflict (store_id) do nothing;
  return new;
end;
$$;

create trigger stores_create_seo
  after insert on public.stores
  for each row execute function public.handle_new_store_seo();

-- =============================================================================
-- store_pages (custom CMS pages)
-- =============================================================================

create table public.store_pages (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  slug text not null,
  title text not null,
  body text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint store_pages_store_slug_unique unique (store_id, slug)
);

comment on table public.store_pages is
  'Custom store pages (About, Contact, landing pages) with per-page SEO.';

create index store_pages_store_id_idx on public.store_pages (store_id);
create index store_pages_store_status_idx on public.store_pages (store_id, status);

create trigger store_pages_set_updated_at
  before update on public.store_pages
  for each row execute function public.handle_updated_at();

-- =============================================================================
-- page_seo_entries (SEO for collections, categories, pages, blog, landing)
-- =============================================================================

create table public.page_seo_entries (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  page_type text not null
    check (page_type in ('collection', 'category', 'page', 'blog', 'landing')),
  entity_id uuid,
  slug text not null,
  title text not null,
  seo_title text,
  seo_description text,
  keywords text[] not null default '{}'::text[],
  canonical_url text,
  og_title text,
  og_description text,
  og_image_url text,
  twitter_title text,
  twitter_description text,
  twitter_image_url text,
  robots text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint page_seo_entries_store_type_slug_unique unique (store_id, page_type, slug)
);

comment on table public.page_seo_entries is
  'Per-page SEO for collections, categories, custom pages, blog posts, and landing pages.';

create index page_seo_entries_store_id_idx on public.page_seo_entries (store_id);
create index page_seo_entries_entity_id_idx on public.page_seo_entries (entity_id)
  where entity_id is not null;

create trigger page_seo_entries_set_updated_at
  before update on public.page_seo_entries
  for each row execute function public.handle_updated_at();

-- =============================================================================
-- url_redirects
-- =============================================================================

create table public.url_redirects (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  from_path text not null,
  to_path text not null,
  status_code smallint not null default 301
    check (status_code in (301, 302)),
  is_active boolean not null default true,
  hit_count integer not null default 0 check (hit_count >= 0),
  last_hit_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint url_redirects_store_from_path_unique unique (store_id, from_path)
);

comment on table public.url_redirects is
  'URL redirect rules (301/302) per store.';

create index url_redirects_store_id_idx on public.url_redirects (store_id);
create index url_redirects_store_active_idx on public.url_redirects (store_id, is_active)
  where is_active = true;

create trigger url_redirects_set_updated_at
  before update on public.url_redirects
  for each row execute function public.handle_updated_at();

-- =============================================================================
-- url_redirect_history
-- =============================================================================

create table public.url_redirect_history (
  id uuid primary key default gen_random_uuid(),
  redirect_id uuid not null references public.url_redirects (id) on delete cascade,
  store_id uuid not null references public.stores (id) on delete cascade,
  from_path text not null,
  to_path text not null,
  status_code smallint not null,
  action text not null
    check (action in ('created', 'updated', 'deleted', 'deactivated')),
  changed_at timestamptz not null default timezone('utc', now())
);

comment on table public.url_redirect_history is
  'Audit trail for redirect changes.';

create index url_redirect_history_redirect_id_idx
  on public.url_redirect_history (redirect_id, changed_at desc);

-- =============================================================================
-- seo_broken_links (scan results)
-- =============================================================================

create table public.seo_broken_links (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  url text not null,
  link_type text not null
    check (link_type in ('internal', 'external', 'image')),
  status_code integer,
  source_page text,
  suggestion text,
  is_resolved boolean not null default false,
  scanned_at timestamptz not null default timezone('utc', now()),

  constraint seo_broken_links_store_url_unique unique (store_id, url, link_type)
);

comment on table public.seo_broken_links is
  'Broken link and image scan results per store.';

create index seo_broken_links_store_id_idx on public.seo_broken_links (store_id);
create index seo_broken_links_store_unresolved_idx
  on public.seo_broken_links (store_id, is_resolved)
  where is_resolved = false;

-- =============================================================================
-- Row Level Security
-- =============================================================================

alter table public.store_seo enable row level security;
alter table public.store_seo force row level security;

alter table public.store_pages enable row level security;
alter table public.store_pages force row level security;

alter table public.page_seo_entries enable row level security;
alter table public.page_seo_entries force row level security;

alter table public.url_redirects enable row level security;
alter table public.url_redirects force row level security;

alter table public.url_redirect_history enable row level security;
alter table public.url_redirect_history force row level security;

alter table public.seo_broken_links enable row level security;
alter table public.seo_broken_links force row level security;

-- store_seo policies
create policy "store_seo_select_public"
  on public.store_seo for select to anon, authenticated
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_seo.store_id and s.status = 'active'
    )
  );

create policy "store_seo_manage_owner"
  on public.store_seo for all to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "store_seo_select_admin"
  on public.store_seo for select to authenticated
  using (public.is_admin());

-- store_pages policies
create policy "store_pages_select_public"
  on public.store_pages for select to anon, authenticated
  using (
    status = 'published'
    and exists (
      select 1 from public.stores s
      where s.id = store_pages.store_id and s.status = 'active'
    )
  );

create policy "store_pages_manage_owner"
  on public.store_pages for all to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "store_pages_select_admin"
  on public.store_pages for select to authenticated
  using (public.is_admin());

-- page_seo_entries policies
create policy "page_seo_entries_select_public"
  on public.page_seo_entries for select to anon, authenticated
  using (
    status = 'published'
    and exists (
      select 1 from public.stores s
      where s.id = page_seo_entries.store_id and s.status = 'active'
    )
  );

create policy "page_seo_entries_manage_owner"
  on public.page_seo_entries for all to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "page_seo_entries_select_admin"
  on public.page_seo_entries for select to authenticated
  using (public.is_admin());

-- url_redirects policies (owner only — no public read)
create policy "url_redirects_manage_owner"
  on public.url_redirects for all to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "url_redirects_select_admin"
  on public.url_redirects for select to authenticated
  using (public.is_admin());

-- url_redirect_history policies
create policy "url_redirect_history_select_owner"
  on public.url_redirect_history for select to authenticated
  using (public.is_store_owner(store_id));

create policy "url_redirect_history_insert_owner"
  on public.url_redirect_history for insert to authenticated
  with check (public.is_store_owner(store_id));

create policy "url_redirect_history_select_admin"
  on public.url_redirect_history for select to authenticated
  using (public.is_admin());

-- seo_broken_links policies
create policy "seo_broken_links_manage_owner"
  on public.seo_broken_links for all to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

create policy "seo_broken_links_select_admin"
  on public.seo_broken_links for select to authenticated
  using (public.is_admin());

-- Grants
grant select on public.store_seo to anon, authenticated;
grant select, insert, update, delete on public.store_seo to authenticated;

grant select on public.store_pages to anon, authenticated;
grant select, insert, update, delete on public.store_pages to authenticated;

grant select on public.page_seo_entries to anon, authenticated;
grant select, insert, update, delete on public.page_seo_entries to authenticated;

grant select, insert, update, delete on public.url_redirects to authenticated;
grant select, insert on public.url_redirect_history to authenticated;
grant select, insert, update, delete on public.seo_broken_links to authenticated;
