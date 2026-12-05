-- Reconstruct the fresh-project schema effects of historical gallery and quotes migrations.
-- This is a new migration version: historical applied versions remain immutable.
-- On the linked production project, image_gallery already exists and the quote policies
-- already have these expressions, so this migration is intended to be behavior-preserving.

alter table public.products
  add column if not exists image_gallery text[] not null default '{}'::text[];

comment on column public.products.image_gallery is
  'Additional product image URLs; image_url remains the primary/legacy image.';

alter table public.quotes enable row level security;

-- Replace the initial customer-only read policy with the verified consolidated policy.
drop policy if exists "customers read own quotes" on public.quotes;
drop policy if exists "customers and admins read quotes" on public.quotes;

create policy "customers and admins read quotes"
  on public.quotes
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1
      from public.profiles p
      where p.id = (select auth.uid())
        and p.role = 'ADMIN'
        and p.is_active is true
    )
  );

-- Keep customer/anonymous submission limited to unclaimed or own-user quote rows.
drop policy if exists "customers submit quotes" on public.quotes;

create policy "customers submit quotes"
  on public.quotes
  for insert
  to anon, authenticated
  with check (
    user_id is null
    or user_id = (select auth.uid())
  );

-- Explicitly ensure the required table privileges; RLS remains the row-level boundary.
grant select, insert on table public.quotes to authenticated;
grant insert on table public.quotes to anon;
