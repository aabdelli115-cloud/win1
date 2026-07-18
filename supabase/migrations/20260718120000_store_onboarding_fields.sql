-- Store onboarding fields for the WinMax merchant setup experience.

alter table public.stores
  add column if not exists category text,
  add column if not exists personality text
    check (personality is null or personality in ('simple', 'luxury', 'modern', 'bold')),
  add column if not exists logo_preference text
    check (logo_preference is null or logo_preference in ('upload_later', 'ai_generate')),
  add column if not exists plan text not null default 'starter'
    check (plan in ('starter', 'growth', 'enterprise')),
  add column if not exists onboarding_step smallint not null default 0
    check (onboarding_step between 0 and 6),
  add column if not exists onboarding_completed boolean not null default false;

comment on column public.stores.category is 'Merchant product category selected during onboarding.';
comment on column public.stores.personality is 'Store visual personality: simple, luxury, modern, bold.';
comment on column public.stores.logo_preference is 'Logo choice during onboarding.';
comment on column public.stores.onboarding_step is 'Last completed onboarding step (0–6).';
comment on column public.stores.onboarding_completed is 'True when the merchant finished the onboarding flow.';

create index if not exists stores_onboarding_completed_idx
  on public.stores (owner_id, onboarding_completed);
