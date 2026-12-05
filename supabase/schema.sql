-- DM Service Georgia — Supabase schema (FUTURE PHASE, not applied yet).
-- Designed for the Free Plan: few tables, narrow selects, indexes for every
-- list/filter the UI does, RLS so the public anon key is strictly read-only.
--
-- Images live in Supabase Storage (bucket `products`), uploaded by the admin
-- panel already compressed to WebP (full ≤1600px + thumb ≤480px), with
-- content-hashed names and `cacheControl: 31536000` → repeat views cost no egress.

create extension if not exists pg_trgm;

-- ---------------------------------------------------------------- admins
-- A row here (linked to a Supabase Auth user) grants write access.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ------------------------------------------------------------ categories
create table public.categories (
  id          text primary key default ('cat-' || substr(md5(random()::text), 1, 10)),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name        text not null,
  description text not null default '',
  image       text not null default '',
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now()
);
create index categories_sort_idx on public.categories (sort_order);

-- -------------------------------------------------------------- products
-- Specs and images are JSONB arrays: fully dynamic (admin adds any spec name)
-- and fetched in one row read — no join fan-out on the product page.
create table public.products (
  id           text primary key default ('p-' || substr(md5(random()::text), 1, 12)),
  slug         text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name         text not null,
  model        text not null default '',
  brand        text not null default '',
  category_id  text not null references public.categories (id) on delete restrict,
  description  text not null default '',
  images       jsonb not null default '[]'::jsonb,  -- ProductImage[]
  specs        jsonb not null default '[]'::jsonb,  -- ProductSpec[]
  availability text not null default 'in_stock' check (availability in ('in_stock', 'on_order', 'out_of_stock')),
  price        numeric(12, 2),
  featured     boolean not null default false,
  published    boolean not null default true,
  search_text  text generated always as (lower(name || ' ' || model || ' ' || brand)) stored,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Catalog listing: published rows, by category, newest first (keyset/range pagination).
create index products_pub_cat_created_idx on public.products (category_id, created_at desc) where published;
create index products_pub_created_idx     on public.products (created_at desc) where published;
create index products_pub_name_idx        on public.products (name) where published;
create index products_pub_price_idx       on public.products (price) where published;
create index products_featured_idx        on public.products (created_at desc) where published and featured;
-- Search by name / model / brand (ILIKE '%q%' uses the trigram index).
create index products_search_trgm_idx     on public.products using gin (search_text gin_trgm_ops);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- -------------------------------------------------------------- settings
-- Single row of site-wide content (contacts, WhatsApp, hero, about…), read once
-- per visit and cached on the client.
create table public.settings (
  id         int primary key default 1 check (id = 1),
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- -------------------------------------------- read-only public views
-- camelCase shapes matching src/types, used by the client list endpoints
-- (narrow columns) and by scripts/prerender.mjs at build time.
create or replace view public.products_list with (security_invoker = true) as
  select id, slug, name, model, brand, category_id as "categoryId",
         images -> 0 as image, availability, price, featured, published,
         created_at as "createdAt"
  from public.products where published;

create or replace view public.products_public with (security_invoker = true) as
  select id, slug, name, model, brand, category_id as "categoryId", description,
         images, specs, availability, price, featured, published,
         created_at as "createdAt", updated_at as "updatedAt"
  from public.products where published;

create or replace view public.categories_public with (security_invoker = true) as
  select id, slug, name, description, image, sort_order as "order"
  from public.categories order by sort_order;

-- -------------------------------------------------------------------- RLS
alter table public.admins     enable row level security;
alter table public.categories enable row level security;
alter table public.products   enable row level security;
alter table public.settings   enable row level security;

create policy "admins read self" on public.admins for select using (user_id = auth.uid());

create policy "public read categories" on public.categories for select using (true);
create policy "admin write categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

create policy "public read published products" on public.products for select using (published or public.is_admin());
create policy "admin write products" on public.products for all using (public.is_admin()) with check (public.is_admin());

create policy "public read settings" on public.settings for select using (true);
create policy "admin write settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 1048576, array['image/webp', 'image/avif', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "public read product images" on storage.objects for select using (bucket_id = 'products');
create policy "admin upload product images" on storage.objects for insert with check (bucket_id = 'products' and public.is_admin());
create policy "admin update product images" on storage.objects for update using (bucket_id = 'products' and public.is_admin());
create policy "admin delete product images" on storage.objects for delete using (bucket_id = 'products' and public.is_admin());
