-- DM Service Georgia — Supabase schema (initial migration).
-- Apply from the terminal: `supabase db push --include-seed` (seed = supabase/seed.sql),
-- or paste supabase/setup.sql (this file + demo catalog) into the SQL Editor.
-- Designed for the Free Plan: few tables, narrow selects, indexes for every
-- list/filter the UI does, RLS so the public anon key is strictly read-only.
--
-- Images live in Supabase Storage (bucket `products`), uploaded by the admin
-- panel already compressed to WebP (full ≤1280px/≤200 KB + thumb ≤400px/≤30 KB),
-- with unique names and `cacheControl: 31536000` → repeat views cost no egress.
-- Replaced/deleted photos are removed from storage by the admin client.

create extension if not exists pg_trgm with schema extensions;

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
  created_at  timestamptz not null default now(),
  -- Size guards: keep rows small and block inline base64 images (must be URLs).
  constraint categories_name_len check (char_length(name) between 1 and 100),
  constraint categories_desc_len check (char_length(description) <= 500),
  constraint categories_image_url check (char_length(image) <= 500 and image !~ '^data:')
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
  updated_at   timestamptz not null default now(),
  -- Size guards (free plan: 500 MB database). A typical product row is ~3 KB.
  constraint products_name_len   check (char_length(name) between 1 and 200),
  constraint products_model_len  check (char_length(model) <= 100),
  constraint products_brand_len  check (char_length(brand) <= 100),
  constraint products_desc_len   check (char_length(description) <= 5000),
  constraint products_images_max check (jsonb_typeof(images) = 'array' and jsonb_array_length(images) <= 6),
  -- ~6 images × URLs fit easily; inline base64 photos would not.
  constraint products_images_size check (octet_length(images::text) <= 8000 and images::text !~ '"data:'),
  constraint products_specs_max  check (jsonb_typeof(specs) = 'array' and jsonb_array_length(specs) <= 60),
  constraint products_specs_size check (octet_length(specs::text) <= 20000),
  constraint products_price_pos  check (price is null or price >= 0)
);

-- Catalog listing: published rows, by category, newest first (keyset/range pagination).
create index products_pub_cat_created_idx on public.products (category_id, created_at desc) where published;
create index products_pub_created_idx     on public.products (created_at desc) where published;
create index products_pub_name_idx        on public.products (name) where published;
create index products_pub_price_idx       on public.products (price) where published;
create index products_featured_idx        on public.products (created_at desc) where published and featured;
-- Search by name / model / brand (ILIKE '%q%' uses the trigram index).
create index products_search_trgm_idx     on public.products using gin (search_text extensions.gin_trgm_ops);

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
  updated_at timestamptz not null default now(),
  constraint settings_size check (octet_length(data::text) <= 20000 and data::text !~ '"data:')
);

-- The client maps snake_case → camelCase with PostgREST column aliases
-- (e.g. select=categoryId:category_id), so no extra views are needed.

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
-- Hard server-side cap: 200 KB per file (the admin compresses every photo to
-- fit before upload, so this only stops bypass attempts), images only.
values ('products', 'products', true, 204800, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "public read product images" on storage.objects for select using (bucket_id = 'products');
create policy "admin upload product images" on storage.objects for insert with check (bucket_id = 'products' and public.is_admin());
create policy "admin update product images" on storage.objects for update using (bucket_id = 'products' and public.is_admin());
create policy "admin delete product images" on storage.objects for delete using (bucket_id = 'products' and public.is_admin());
