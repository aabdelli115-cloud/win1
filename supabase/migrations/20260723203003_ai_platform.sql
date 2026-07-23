-- WinMax AI Platform — isolated provider-neutral generations, studios, and usage

-- =============================================================================
-- Generation ledger
-- =============================================================================

create table public.ai_generations (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  feature text not null check (feature in ('content', 'image', 'assistant', 'analytics')),
  provider text not null check (char_length(provider) between 1 and 50),
  model text not null check (char_length(model) between 1 and 150),
  status text not null default 'pending'
    check (status in ('pending', 'completed', 'failed')),
  request_payload jsonb not null default '{}'::jsonb
    check (jsonb_typeof(request_payload) = 'object'),
  response_metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(response_metadata) = 'object'),
  input_tokens integer not null default 0 check (input_tokens >= 0),
  output_tokens integer not null default 0 check (output_tokens >= 0),
  estimated_cost_usd numeric(14, 8) not null default 0
    check (estimated_cost_usd >= 0),
  latency_ms integer not null default 0 check (latency_ms >= 0),
  provider_request_id text,
  error_code text,
  error_message text,
  created_at timestamptz not null default timezone('utc', now()),
  completed_at timestamptz
);

comment on table public.ai_generations is
  'Provider-neutral AI request ledger used for observability, metering, and AI Analytics.';

create index ai_generations_store_created_idx
  on public.ai_generations (store_id, created_at desc);
create index ai_generations_store_feature_idx
  on public.ai_generations (store_id, feature, created_at desc);
create index ai_generations_store_provider_idx
  on public.ai_generations (store_id, provider, created_at desc);

-- Pre-aggregated usage keeps AI Analytics bounded as request volume grows.
create table public.ai_usage_daily (
  store_id uuid not null references public.stores (id) on delete cascade,
  usage_date date not null,
  provider text not null,
  feature text not null,
  total_requests bigint not null default 0 check (total_requests >= 0),
  successful_requests bigint not null default 0 check (successful_requests >= 0),
  failed_requests bigint not null default 0 check (failed_requests >= 0),
  input_tokens bigint not null default 0 check (input_tokens >= 0),
  output_tokens bigint not null default 0 check (output_tokens >= 0),
  estimated_cost_usd numeric(16, 8) not null default 0
    check (estimated_cost_usd >= 0),
  total_latency_ms bigint not null default 0 check (total_latency_ms >= 0),
  completed_requests bigint not null default 0 check (completed_requests >= 0),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (store_id, usage_date, provider, feature)
);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.rollup_ai_generation()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.ai_usage_daily (
      store_id, usage_date, provider, feature, total_requests
    )
    values (
      new.store_id, (new.created_at at time zone 'utc')::date,
      new.provider, new.feature, 1
    )
    on conflict (store_id, usage_date, provider, feature)
    do update set
      total_requests = public.ai_usage_daily.total_requests + 1,
      updated_at = timezone('utc', now());
  elsif
    tg_op = 'UPDATE'
    and old.status = 'pending'
    and new.status in ('completed', 'failed')
  then
    insert into public.ai_usage_daily (
      store_id,
      usage_date,
      provider,
      feature,
      successful_requests,
      failed_requests,
      input_tokens,
      output_tokens,
      estimated_cost_usd,
      total_latency_ms,
      completed_requests
    )
    values (
      new.store_id,
      (new.created_at at time zone 'utc')::date,
      new.provider,
      new.feature,
      case when new.status = 'completed' then 1 else 0 end,
      case when new.status = 'failed' then 1 else 0 end,
      new.input_tokens,
      new.output_tokens,
      new.estimated_cost_usd,
      new.latency_ms,
      1
    )
    on conflict (store_id, usage_date, provider, feature)
    do update set
      successful_requests =
        public.ai_usage_daily.successful_requests + excluded.successful_requests,
      failed_requests =
        public.ai_usage_daily.failed_requests + excluded.failed_requests,
      input_tokens = public.ai_usage_daily.input_tokens + excluded.input_tokens,
      output_tokens = public.ai_usage_daily.output_tokens + excluded.output_tokens,
      estimated_cost_usd =
        public.ai_usage_daily.estimated_cost_usd + excluded.estimated_cost_usd,
      total_latency_ms =
        public.ai_usage_daily.total_latency_ms + excluded.total_latency_ms,
      completed_requests =
        public.ai_usage_daily.completed_requests + excluded.completed_requests,
      updated_at = timezone('utc', now());
  end if;

  return new;
end;
$$;

create trigger ai_generations_rollup_usage
  after insert or update of status on public.ai_generations
  for each row execute function private.rollup_ai_generation();

-- =============================================================================
-- AI Content Studio
-- =============================================================================

create table public.ai_content_documents (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete cascade,
  generation_id uuid references public.ai_generations (id) on delete set null,
  title text not null check (char_length(title) between 1 and 200),
  content_type text not null check (content_type in (
    'product_description',
    'marketing_copy',
    'email',
    'blog_post',
    'seo',
    'social_post',
    'translation',
    'custom'
  )),
  language text not null default 'en' check (char_length(language) between 2 and 20),
  tone text not null default 'professional' check (char_length(tone) between 1 and 50),
  prompt text not null default '',
  content text not null,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index ai_content_documents_store_updated_idx
  on public.ai_content_documents (store_id, updated_at desc);

create trigger ai_content_documents_set_updated_at
  before update on public.ai_content_documents
  for each row execute function public.handle_updated_at();

-- =============================================================================
-- AI Image Studio
-- =============================================================================

create table public.ai_image_assets (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete cascade,
  generation_id uuid references public.ai_generations (id) on delete set null,
  prompt text not null,
  revised_prompt text,
  storage_path text not null,
  public_url text not null,
  mime_type text not null check (mime_type like 'image/%'),
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default timezone('utc', now())
);

create index ai_image_assets_store_created_idx
  on public.ai_image_assets (store_id, created_at desc);

-- =============================================================================
-- AI Assistant
-- =============================================================================

create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete cascade,
  title text not null default 'New conversation'
    check (char_length(title) between 1 and 200),
  provider text not null check (char_length(provider) between 1 and 50),
  model text not null check (char_length(model) between 1 and 150),
  system_prompt text,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index ai_conversations_store_updated_idx
  on public.ai_conversations (store_id, updated_at desc);

create trigger ai_conversations_set_updated_at
  before update on public.ai_conversations
  for each row execute function public.handle_updated_at();

create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations (id) on delete cascade,
  store_id uuid not null references public.stores (id) on delete cascade,
  generation_id uuid references public.ai_generations (id) on delete set null,
  role text not null check (role in ('system', 'user', 'assistant')),
  content text not null check (char_length(content) > 0),
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default timezone('utc', now())
);

create index ai_messages_conversation_created_idx
  on public.ai_messages (conversation_id, created_at);
create index ai_messages_store_created_idx
  on public.ai_messages (store_id, created_at desc);

-- =============================================================================
-- Row Level Security
-- =============================================================================

alter table public.ai_generations enable row level security;
alter table public.ai_generations force row level security;
alter table public.ai_usage_daily enable row level security;
alter table public.ai_usage_daily force row level security;
alter table public.ai_content_documents enable row level security;
alter table public.ai_content_documents force row level security;
alter table public.ai_image_assets enable row level security;
alter table public.ai_image_assets force row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_conversations force row level security;
alter table public.ai_messages enable row level security;
alter table public.ai_messages force row level security;

create policy "ai_generations_owner_all"
  on public.ai_generations for all to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id) and user_id = auth.uid());

create policy "ai_content_documents_owner_all"
  on public.ai_content_documents for all to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id) and created_by = auth.uid());

create policy "ai_image_assets_owner_all"
  on public.ai_image_assets for all to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id) and created_by = auth.uid());

create policy "ai_conversations_owner_all"
  on public.ai_conversations for all to authenticated
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id) and created_by = auth.uid());

create policy "ai_messages_owner_all"
  on public.ai_messages for all to authenticated
  using (public.is_store_owner(store_id))
  with check (
    public.is_store_owner(store_id)
    and exists (
      select 1
      from public.ai_conversations conversation
      where conversation.id = ai_messages.conversation_id
        and conversation.store_id = ai_messages.store_id
    )
  );

create policy "ai_generations_admin_select"
  on public.ai_generations for select to authenticated
  using (public.is_admin());

create policy "ai_usage_daily_owner_select"
  on public.ai_usage_daily for select to authenticated
  using (public.is_store_owner(store_id));

create policy "ai_usage_daily_admin_select"
  on public.ai_usage_daily for select to authenticated
  using (public.is_admin());

grant select, insert, update, delete on public.ai_generations to authenticated;
grant select on public.ai_usage_daily to authenticated;
grant select, insert, update, delete on public.ai_content_documents to authenticated;
grant select, insert, update, delete on public.ai_image_assets to authenticated;
grant select, insert, update, delete on public.ai_conversations to authenticated;
grant select, insert, update, delete on public.ai_messages to authenticated;

-- =============================================================================
-- AI-generated image storage
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'ai-assets',
  'ai-assets',
  true,
  10485760,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

create policy "ai_assets_select_public"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'ai-assets');

create policy "ai_assets_insert_owner"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'ai-assets'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and public.is_store_owner(((storage.foldername(name))[1])::uuid)
  );

create policy "ai_assets_update_owner"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'ai-assets'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and public.is_store_owner(((storage.foldername(name))[1])::uuid)
  )
  with check (
    bucket_id = 'ai-assets'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and public.is_store_owner(((storage.foldername(name))[1])::uuid)
  );

create policy "ai_assets_delete_owner"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'ai-assets'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and public.is_store_owner(((storage.foldername(name))[1])::uuid)
  );
