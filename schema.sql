-- Run once in a NEW Supabase project's SQL Editor.
create table public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  sku text not null check (char_length(trim(sku)) between 1 and 40),
  category text not null check (char_length(trim(category)) between 1 and 60),
  quantity integer not null check (quantity between 0 and 1000000),
  price numeric(12,2) not null check (price between 0 and 10000000),
  created_at timestamptz not null default now(),
  unique (user_id, sku)
);
create index products_user_created_idx on public.products(user_id, created_at desc);
alter table public.products enable row level security;
revoke all on public.products from anon, authenticated;
grant select, insert, update, delete on public.products to authenticated;
create policy "Read own products" on public.products for select to authenticated using ((select auth.uid()) = user_id);
create policy "Create own products" on public.products for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own products" on public.products for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own products" on public.products for delete to authenticated using ((select auth.uid()) = user_id);
