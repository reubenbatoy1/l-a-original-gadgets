-- L & A Original Gadgets — Initial Database Schema, Indexes & RLS
-- Follows supabase-postgres-best-practices:
--   * bigint generated always as identity PKs (uuid for auth.users references)
--   * timestamptz for timestamps, numeric(12,2) for PHP pricing, text for strings
--   * indexed FKs, partial & composite indexes, tsvector + GIN search
--   * FORCE ROW LEVEL SECURITY + cached (select private.is_admin()) helper

create schema if not exists private;

-- 1. Admin Role Registry (managed via Supabase SQL Editor / service_role)
create table if not exists public.admin_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'admin' check (role in ('admin', 'super_admin')),
  created_at timestamptz not null default now()
);

alter table public.admin_roles enable row level security;
alter table public.admin_roles force row level security;

-- Users can only inspect their own admin role row after signing in
drop policy if exists "admin_roles_self_select" on public.admin_roles;
create policy "admin_roles_self_select"
  on public.admin_roles
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Private Security Definer helper for RLS evaluation (not exposed on public API)
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from public.admin_roles ar
      where ar.user_id = (select auth.uid())
    );
$$;

-- Updated-at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Product Categories
create table if not exists public.categories (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists categories_active_sort_idx
  on public.categories (sort_order, id)
  where is_active = true;

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

alter table public.categories enable row level security;
alter table public.categories force row level security;

drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read"
  on public.categories
  for select
  to anon, authenticated
  using (is_active = true or (select private.is_admin()));

drop policy if exists "categories_admin_insert" on public.categories;
create policy "categories_admin_insert"
  on public.categories
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "categories_admin_update" on public.categories;
create policy "categories_admin_update"
  on public.categories
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "categories_admin_delete" on public.categories;
create policy "categories_admin_delete"
  on public.categories
  for delete
  to authenticated
  using ((select private.is_admin()));

-- 3. Mindanao Branches
create table if not exists public.branches (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique,
  city text not null,
  badge_label text not null default '',
  address text not null,
  hours text not null,
  phone text not null,
  maps_url text not null default '',
  messenger_url text not null default '',
  latitude numeric(9,6),
  longitude numeric(9,6),
  is_main boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists branches_active_sort_idx
  on public.branches (sort_order, id)
  where is_active = true;

drop trigger if exists branches_set_updated_at on public.branches;
create trigger branches_set_updated_at
  before update on public.branches
  for each row execute function public.set_updated_at();

alter table public.branches enable row level security;
alter table public.branches force row level security;

drop policy if exists "branches_public_read" on public.branches;
create policy "branches_public_read"
  on public.branches
  for select
  to anon, authenticated
  using (is_active = true or (select private.is_admin()));

drop policy if exists "branches_admin_insert" on public.branches;
create policy "branches_admin_insert"
  on public.branches
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "branches_admin_update" on public.branches;
create policy "branches_admin_update"
  on public.branches
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "branches_admin_delete" on public.branches;
create policy "branches_admin_delete"
  on public.branches
  for delete
  to authenticated
  using ((select private.is_admin()));

-- 4. Products Inventory (Showcase & Direct Inquiry — No Cart/Orders)
create table if not exists public.products (
  id bigint generated always as identity primary key,
  category_id bigint not null references public.categories(id) on delete restrict,
  title text not null,
  slug text not null unique,
  brand text not null,
  badge text not null default 'On-Hand Bonifacio',
  condition text not null default 'Grade A+ Tested'
    check (condition in ('Brand New Sealed', 'Grade A+ Tested', 'Open-Box')),
  price numeric(12,2) not null check (price >= 0),
  srp_price numeric(12,2) check (srp_price is null or srp_price >= 0),
  monthly_installment_text text not null default '',
  stock_status text not null default 'in_stock'
    check (stock_status in ('in_stock', 'sold_out')),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  description text not null default '',
  specs jsonb not null default '[]'::jsonb,
  inclusions text[] not null default '{}',
  payment_options text[] not null default array['COD', 'GGives', 'Skyro', 'Credit Card', 'GCash', 'Maya'],
  front_image_url text not null default '',
  back_image_url text not null default '',
  search_vector tsvector generated always as (
    to_tsvector(
      'english',
      coalesce(title, '') || ' ' ||
      coalesce(brand, '') || ' ' ||
      coalesce(badge, '') || ' ' ||
      coalesce(condition, '') || ' ' ||
      coalesce(description, '')
    )
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Foreign key index + composite/partial catalog indexes for fast mobile pagination
create index if not exists products_category_id_idx
  on public.products (category_id);

create index if not exists products_active_cat_price_idx
  on public.products (category_id, price, id)
  where is_active = true;

create index if not exists products_active_created_idx
  on public.products (created_at desc, id desc)
  where is_active = true;

create index if not exists products_active_stock_created_idx
  on public.products (stock_status, created_at desc, id desc)
  where is_active = true;

create index if not exists products_featured_idx
  on public.products (created_at desc, id desc)
  where is_active = true and is_featured = true;

create index if not exists products_search_gin_idx
  on public.products using gin (search_vector);

create index if not exists products_payment_gin_idx
  on public.products using gin (payment_options);

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

alter table public.products enable row level security;
alter table public.products force row level security;

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
  on public.products
  for select
  to anon, authenticated
  using (is_active = true or (select private.is_admin()));

drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert"
  on public.products
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update"
  on public.products
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete"
  on public.products
  for delete
  to authenticated
  using ((select private.is_admin()));

-- 5. Store Global Settings (Editable Hotline / Messenger / Warranty Copy)
create table if not exists public.store_settings (
  id smallint primary key default 1 check (id = 1),
  store_name text not null default 'L & A Original Gadgets',
  tagline text not null default 'We bring your ideas to life',
  primary_hotline text not null default '0953 491 6172',
  messenger_url text not null default 'https://m.me/LAOriginalGadgetsDavao',
  facebook_url text not null default 'https://facebook.com/LAOriginalGadgetsDavao',
  viber_number text not null default '0953 491 6172',
  warranty_summary text not null default '7-Day Unit Replacement + Dedicated In-House Service Center & Lifetime Diagnostic Support at our Bonifacio Main Branch.',
  updated_at timestamptz not null default now()
);

drop trigger if exists store_settings_set_updated_at on public.store_settings;
create trigger store_settings_set_updated_at
  before update on public.store_settings
  for each row execute function public.set_updated_at();

alter table public.store_settings enable row level security;
alter table public.store_settings force row level security;

drop policy if exists "store_settings_public_read" on public.store_settings;
create policy "store_settings_public_read"
  on public.store_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "store_settings_admin_insert" on public.store_settings;
create policy "store_settings_admin_insert"
  on public.store_settings
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "store_settings_admin_update" on public.store_settings;
create policy "store_settings_admin_update"
  on public.store_settings
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
