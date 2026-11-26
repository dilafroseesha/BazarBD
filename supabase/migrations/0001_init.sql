-- ---------------------------------------------------------------------------
-- BazarBD — initial schema
-- Run this in the Supabase SQL editor (or `supabase db push`) before seeding.
-- ---------------------------------------------------------------------------

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id          text primary key,
  name        text not null,
  slug        text not null unique,
  icon        text not null default '🛍️',
  description text not null default '',
  sort_order  integer not null default 100,
  parent_slug text references public.categories (slug) on update cascade on delete set null,
  created_at  timestamptz not null default now()
);

create index if not exists categories_parent_idx on public.categories (parent_slug);

-- ---------------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id             text primary key,
  name           text not null,
  slug           text not null unique,
  category_slug  text not null references public.categories (slug) on update cascade,
  subcategory_slug text references public.categories (slug) on update cascade on delete set null,
  brand          text not null default 'Generic',
  seller         text not null default 'BazarBD',
  description    text not null default '',
  specs          jsonb not null default '{}'::jsonb,
  price          integer not null check (price >= 0),
  original_price integer not null check (original_price >= 0),
  images         text[] not null default '{}',
  rating         numeric(2,1) not null default 0 check (rating >= 0 and rating <= 5),
  review_count   integer not null default 0 check (review_count >= 0),
  stock          integer not null default 0 check (stock >= 0),
  sold           integer not null default 0 check (sold >= 0),
  featured       boolean not null default false,
  flash_deal     boolean not null default false,
  created_at     timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category_slug);
create index if not exists products_subcategory_idx on public.products (subcategory_slug);
create index if not exists products_sold_idx on public.products (sold desc);
create index if not exists products_price_idx on public.products (price);
create index if not exists products_flash_idx on public.products (flash_deal) where flash_deal;

-- ---------------------------------------------------------------------------
-- Users (application-managed auth: scrypt hashes + signed cookie sessions)
-- ---------------------------------------------------------------------------
create table if not exists public.users (
  id            text primary key,
  name          text not null,
  email         text not null unique,
  password_hash text not null,
  role          text not null default 'customer' check (role in ('customer', 'admin')),
  phone         text,
  created_at    timestamptz not null default now()
);

create index if not exists users_email_idx on public.users (lower(email));

-- ---------------------------------------------------------------------------
-- Reviews
-- ---------------------------------------------------------------------------
create table if not exists public.reviews (
  id         text primary key,
  product_id text not null references public.products (id) on delete cascade,
  user_name  text not null,
  rating     integer not null check (rating between 1 and 5),
  comment    text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists reviews_product_idx on public.reviews (product_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id             text primary key,
  number         text not null unique,
  user_id        text not null references public.users (id) on delete restrict,
  items          jsonb not null,
  subtotal       integer not null check (subtotal >= 0),
  shipping       integer not null default 0 check (shipping >= 0),
  discount       integer not null default 0 check (discount >= 0),
  total          integer not null check (total >= 0),
  status         text not null default 'pending'
                 check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  payment_method text not null default 'cod' check (payment_method in ('cod','bkash')),
  customer       jsonb not null,
  timeline       jsonb not null default '[]'::jsonb,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists orders_user_idx on public.orders (user_id, created_at desc);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_created_idx on public.orders (created_at desc);

-- ---------------------------------------------------------------------------
-- Row level security
--
-- The Next.js server talks to Postgres with the service-role key, which
-- bypasses RLS. These policies only expose safe public reads to the anon key
-- (useful for future client-side queries); writes stay server-only.
-- ---------------------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.products   enable row level security;
alter table public.reviews    enable row level security;
alter table public.users      enable row level security;
alter table public.orders     enable row level security;

drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories
  for select using (true);

drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products
  for select using (true);

drop policy if exists "public read reviews" on public.reviews;
create policy "public read reviews" on public.reviews
  for select using (true);

-- No policies on users/orders: only the service role can read or write them.
