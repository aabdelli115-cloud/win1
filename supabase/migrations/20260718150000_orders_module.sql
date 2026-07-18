-- WinMax orders module — merchant workflow statuses, timeline, fulfillment fields

-- =============================================================================
-- order_status enum — merchant-facing lifecycle
-- =============================================================================

alter type public.order_status rename to order_status_old;

create type public.order_status as enum (
  'new',
  'confirmed',
  'preparing',
  'shipped',
  'delivered',
  'cancelled',
  'returned'
);

alter table public.orders
  alter column status drop default;

alter table public.orders
  alter column status type public.order_status
  using (
    case status::text
      when 'pending' then 'new'::public.order_status
      when 'paid' then 'confirmed'::public.order_status
      when 'processing' then 'preparing'::public.order_status
      when 'shipped' then 'shipped'::public.order_status
      when 'delivered' then 'delivered'::public.order_status
      when 'cancelled' then 'cancelled'::public.order_status
      when 'refunded' then 'returned'::public.order_status
      else 'new'::public.order_status
    end
  );

alter table public.orders
  alter column status set default 'new'::public.order_status;

drop type public.order_status_old;

-- =============================================================================
-- Additional order columns
-- =============================================================================

alter table public.orders
  add column if not exists discount_amount integer not null default 0
    check (discount_amount >= 0);

alter table public.orders
  add column if not exists delivery_company text;

comment on column public.orders.discount_amount is
  'Order-level discount in minor currency units (centimes).';

comment on column public.orders.delivery_company is
  'Carrier or delivery partner handling fulfillment.';

alter table public.orders drop constraint if exists orders_total_coherent;

alter table public.orders add constraint orders_total_coherent check (
  total_amount = subtotal_amount + shipping_amount - discount_amount
);

create index if not exists orders_delivery_company_idx
  on public.orders (store_id, delivery_company)
  where delivery_company is not null;

create index if not exists orders_shipping_wilaya_idx
  on public.orders ((shipping_address ->> 'wilaya'))
  where shipping_address ? 'wilaya';

-- =============================================================================
-- order_status_events — timeline / audit trail
-- =============================================================================

create table public.order_status_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  store_id uuid not null references public.stores (id) on delete cascade,
  status public.order_status not null,
  changed_by uuid references public.profiles (id) on delete set null,
  note text,
  created_at timestamptz not null default timezone('utc', now())
);

comment on table public.order_status_events is
  'Append-only order status history for merchant timeline views.';

create index order_status_events_order_id_idx
  on public.order_status_events (order_id, created_at desc);

create index order_status_events_store_id_idx
  on public.order_status_events (store_id, created_at desc);

-- Backfill initial events for existing orders
insert into public.order_status_events (order_id, store_id, status, created_at)
select o.id, o.store_id, o.status, o.created_at
from public.orders o
where not exists (
  select 1
  from public.order_status_events e
  where e.order_id = o.id
);

create or replace function public.log_order_status_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.order_status_events (order_id, store_id, status, changed_by)
    values (new.id, new.store_id, new.status, auth.uid());
  elsif tg_op = 'UPDATE' and old.status is distinct from new.status then
    insert into public.order_status_events (order_id, store_id, status, changed_by)
    values (new.id, new.store_id, new.status, auth.uid());
  end if;
  return new;
end;
$$;

create trigger orders_log_status
  after insert or update of status on public.orders
  for each row
  execute function public.log_order_status_event();

-- =============================================================================
-- RLS — order_status_events
-- =============================================================================

alter table public.order_status_events enable row level security;
alter table public.order_status_events force row level security;

create policy "order_status_events_select_owner"
  on public.order_status_events
  for select
  to authenticated
  using (public.is_store_owner(store_id));

create policy "order_status_events_select_admin"
  on public.order_status_events
  for select
  to authenticated
  using (public.is_admin());

grant select on public.order_status_events to authenticated;

-- =============================================================================
-- RLS — allow store owners to delete orders (merchant dashboard action)
-- =============================================================================

create policy "orders_delete_owner"
  on public.orders
  for delete
  to authenticated
  using (public.is_store_owner(store_id));

grant delete on public.orders to authenticated;
