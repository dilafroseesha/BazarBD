// Generates supabase/seed.sql from the live demo catalogue.
//
// Usage:
//   1. npm run dev
//   2. node scripts/make-seed-sql.mjs
//
// It fetches the dev-only catalogue dump and writes idempotent SQL.

import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const BASE = process.env.SEED_BASE_URL ?? "http://localhost:3000";
const response = await fetch(`${BASE}/api/dev/seed-json`);
if (!response.ok) {
  console.error(`Could not read ${BASE}/api/dev/seed-json (${response.status}). Is the dev server running?`);
  process.exit(1);
}
const data = await response.json();

const q = (value) => `'${String(value).replaceAll("'", "''")}'`;
const json = (value) => `${q(JSON.stringify(value))}::jsonb`;
const arr = (values) => `array[${values.map(q).join(", ")}]::text[]`;

const lines = [];
lines.push("-- ---------------------------------------------------------------------------");
lines.push("-- BazarBD — seed data (generated from src/lib/data/seed.ts)");
lines.push("-- Run supabase/migrations/0001_init.sql first, then this file.");
lines.push("-- Demo logins: admin@bazar.bd / admin123 · shopper@bazar.bd / shopper123");
lines.push("-- ---------------------------------------------------------------------------");
lines.push("");

lines.push("insert into public.categories (id, name, slug, icon, description, sort_order, parent_slug) values");
lines.push(
  data.categories
    .map(
      (c) =>
        `  (${q(c.id)}, ${q(c.name)}, ${q(c.slug)}, ${q(c.icon)}, ${q(c.description)}, ${c.sortOrder}, ${c.parentSlug ? q(c.parentSlug) : "null"})`,
    )
    .join(",\n") +
    `\non conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  icon = excluded.icon,
  description = excluded.description,
  sort_order = excluded.sort_order,
  parent_slug = excluded.parent_slug;`,
);
lines.push("");

lines.push("insert into public.products (id, name, slug, category_slug, subcategory_slug, brand, seller, description, specs, price, original_price, images, rating, review_count, stock, sold, featured, flash_deal, created_at) values");
lines.push(
  data.products
    .map(
      (p) =>
        `  (${q(p.id)}, ${q(p.name)}, ${q(p.slug)}, ${q(p.categorySlug)}, ${p.subcategorySlug ? q(p.subcategorySlug) : "null"}, ${q(p.brand)}, ${q(p.seller)}, ${q(p.description)}, ${json(p.specs)}, ${p.price}, ${p.originalPrice}, ${arr(p.images)}, ${p.rating}, ${p.reviewCount}, ${p.stock}, ${p.sold}, ${p.featured}, ${p.flashDeal}, ${q(p.createdAt)})`,
    )
    .join(",\n") +
    `\non conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  category_slug = excluded.category_slug,
  subcategory_slug = excluded.subcategory_slug,
  brand = excluded.brand,
  seller = excluded.seller,
  description = excluded.description,
  specs = excluded.specs,
  price = excluded.price,
  original_price = excluded.original_price,
  images = excluded.images,
  rating = excluded.rating,
  review_count = excluded.review_count,
  stock = excluded.stock,
  sold = excluded.sold,
  featured = excluded.featured,
  flash_deal = excluded.flash_deal;`,
);
lines.push("");

lines.push("insert into public.users (id, name, email, password_hash, role, phone, created_at) values");
lines.push(
  data.users
    .map(
      (u) =>
        `  (${q(u.id)}, ${q(u.name)}, ${q(u.email)}, ${q(u.passwordHash)}, ${q(u.role)}, ${u.phone ? q(u.phone) : "null"}, ${q(u.createdAt)})`,
    )
    .join(",\n") + "\non conflict (id) do nothing;",
);
lines.push("");

lines.push("insert into public.reviews (id, product_id, user_name, rating, comment, created_at) values");
lines.push(
  data.reviews
    .map(
      (r) =>
        `  (${q(r.id)}, ${q(r.productId)}, ${q(r.userName)}, ${r.rating}, ${q(r.comment)}, ${q(r.createdAt)})`,
    )
    .join(",\n") + "\non conflict (id) do nothing;",
);
lines.push("");

mkdirSync(path.join(process.cwd(), "supabase"), { recursive: true });
writeFileSync(path.join(process.cwd(), "supabase", "seed.sql"), lines.join("\n"), "utf8");
console.log(
  `Wrote supabase/seed.sql — ${data.categories.length} categories, ${data.products.length} products, ${data.users.length} users, ${data.reviews.length} reviews.`,
);
