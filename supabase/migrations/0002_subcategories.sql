-- ---------------------------------------------------------------------------
-- BazarBD — subcategories
--
-- Upgrade an existing database created before subcategories were added.
-- Safe to run multiple times. Fresh installs that already ran the updated
-- 0001_init.sql do not need this, but running it is harmless.
-- ---------------------------------------------------------------------------

alter table public.categories
  add column if not exists parent_slug text;

alter table public.products
  add column if not exists subcategory_slug text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'categories_parent_slug_fkey'
  ) then
    alter table public.categories
      add constraint categories_parent_slug_fkey
      foreign key (parent_slug) references public.categories (slug)
      on update cascade on delete set null;
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'products_subcategory_slug_fkey'
  ) then
    alter table public.products
      add constraint products_subcategory_slug_fkey
      foreign key (subcategory_slug) references public.categories (slug)
      on update cascade on delete set null;
  end if;
end $$;

create index if not exists categories_parent_idx on public.categories (parent_slug);
create index if not exists products_subcategory_idx on public.products (subcategory_slug);
