# BazarBD — a full-stack marketplace (Daraz-style)

A production-shaped e-commerce marketplace built with **Next.js 15**, **Tailwind CSS** and
**Supabase**, designed to deploy on **Vercel**. It ships with a complete customer storefront, an
admin/seller dashboard, cookie-based authentication, server-validated checkout, and a pluggable
data layer that runs on a local JSON store in demo mode or on Postgres/Supabase in production.

> **Branding note:** this is an educational clone of a Daraz-style marketplace. It is not
> affiliated with Daraz or Alibaba Group, and it does not use their logo, copy or product photos.
> All product imagery is placeholder photography from `picsum.photos`; the brand, catalogue and
> content are original. Rename the store in `src/lib/site.ts`.

---

## What's included

### Storefront
- Sticky header with search, two-level category dropdowns, account menu and live cart badge
- Auto-rotating hero carousel, flash-sale rail with a live countdown, category tiles, new arrivals
- Category pages with sort chips, price-band filters and subcategory chips
- Search results with keyword, category and flash-deal filters
- Product pages: gallery, discount pricing, ratings, specs, reviews, seller card, JSON-LD SEO
- Persistent cart (localStorage) with quantity controls, stock caps and free-delivery progress
- Checkout with address form, COD/bKash, promo codes, and server-side price/stock re-validation
- Accounts: signup, login, order history, order detail with delivery timeline

### Admin / Seller Centre (`/admin`)
- Protected by role; redirects non-admins
- KPI dashboard, 7-day sales chart, low-stock list, recent orders
- Product CRUD with image URLs, specs editor, flash/featured flags, category + subcategory picker
- Order management with status pipeline and customer timeline
- Customer list with lifetime value
- Category CRUD with one-level subcategories, parent selection and full editing

### Platform
- **One data interface, two adapters** — demo JSON store and Supabase Postgres
- Server Actions for all mutations (no client-side secrets)
- Signed, HTTP-only session cookies; scrypt password hashing
- SQL schema with indexes, constraints and RLS policies
- Idempotent seed SQL generated from the same catalogue the demo uses
- `/api/health` for uptime checks

---

## Quick start (demo mode)

```bash
npm install
cp .env.example .env.local     # optional — demo mode needs no keys
npm run dev
```

Open <http://localhost:3000>.

Demo accounts:

| Role     | Email              | Password    |
| -------- | ------------------ | ----------- |
| Customer | `shopper@bazar.bd` | `shopper123` |
| Admin    | `admin@bazar.bd`   | `admin123`   |

Demo data lives in `.data/store.json` and is created on first run. Orders you place persist across
restarts; delete that file to reset the store.

---

## Connecting Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run `supabase/migrations/0001_init.sql`.
   Upgrading an older database? Also run `supabase/migrations/0002_subcategories.sql`.
3. Run `supabase/seed.sql` (33 products, 10 categories + 43 subcategories, demo users, reviews).
4. Fill in `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
AUTH_SECRET=<random 32-byte hex>
```

5. Restart `npm run dev`. The footer and `/api/health` should now report `supabase`.

The app switches adapters automatically when all three Supabase values are present. The service-role
key is used **only** in server code (`src/lib/supabase/server.ts`); never import that module into a
client component.

### Regenerating the seed SQL

The catalogue lives in TypeScript. To re-emit `supabase/seed.sql` after editing
`src/lib/data/seed.ts`:

```bash
npm run dev                    # in one terminal
node scripts/make-seed-sql.mjs # in another
```

---

## Deploying to Vercel

1. Push the repo to GitHub and import it in Vercel.
2. Add the four environment variables above (Production + Preview).
3. Deploy — the default Next.js build needs no extra configuration.

Notes:
- **Demo mode does not work on Vercel** for writes: the filesystem is read-only and serverless
  instances are ephemeral. Configure Supabase for any deployed environment.
- `AUTH_SECRET` must be set in production, otherwise sessions fall back to a development constant.
- Optionally add a Supabase custom domain and pooler connection string later if you move to
  server-side SQL clients.

---

## Project structure

```
src/
  app/
    (shop)/                 storefront route group (header + footer + cart provider)
      page.tsx              home
      c/[slug]/             category listing
      search/               search + flash sale
      p/[slug]/             product detail
      cart/ checkout/       cart and checkout
      login/ signup/        auth
      account/              profile, order history, order detail
    admin/                  seller centre (own layout, role-protected)
      products/ orders/ customers/ categories/
    api/health/             uptime probe
    api/dev/seed-json/      dev-only catalogue dump for seed generation
  components/               UI primitives, cart provider, forms, admin widgets
  lib/
    data/                   types, seed, demo adapter, Supabase adapter, selector
    auth/                   scrypt hashing, signed cookie sessions, auth actions
    actions/                order + admin server actions
    supabase/               server client factory
supabase/
  migrations/0001_init.sql  schema, indexes, RLS
  migrations/0002_subcategories.sql  upgrade path for existing databases
  seed.sql                  generated demo data
scripts/make-seed-sql.mjs   catalogue → SQL
```

### Data layer

`src/lib/data/index.ts` exports a single `db` object implementing `DataAdapter`
(`src/lib/data/types.ts`). Pages and actions never branch on the backend:

```ts
const products = await db.listProducts({ category: "fashion", sort: "new" });
```

- `demo-adapter.ts` — in-memory store persisted to `.data/store.json`
- `supabase-adapter.ts` — Postgres via the service-role client, with row mappers

Adding a third backend (Prisma, Drizzle, an external API) means implementing the same interface.

### Security model

- Passwords: `scrypt` with a per-user random salt (`src/lib/auth/password.ts`).
- Sessions: HMAC-SHA256-signed, HTTP-only, SameSite=Lax cookie with a 30-day expiry.
- Checkout: the server recomputes line prices, shipping and promo discounts from the database;
  client totals are display-only. Stock is decremented after validation.
- Admin: `requireAdmin()` guards every admin page and every admin server action.
- RLS: public read policies for catalogue tables; `users` and `orders` are service-role only.

### Known demo limitations

- Payments are simulated (COD / manual bKash) — no gateway integration.
- Product images are remote placeholders; swap `images` for Supabase Storage URLs in production.
- Order creation is not wrapped in a Postgres transaction. For high-concurrency stock accuracy,
  move order placement into a Postgres function (`create_order(...)`) or RPC.
- No email/SMS notifications; the confirmation is on-screen only.

---

## Scripts

| Command             | Description                          |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the dev server on port 3000    |
| `npm run build`     | Production build                     |
| `npm run start`     | Serve the production build           |
| `npm run typecheck` | TypeScript check with no emit        |
| `npm run seed:sql`  | Regenerate `supabase/seed.sql` (dev server must be running) |
| `npm run e2e`       | Browser smoke test of storefront + admin flows |

The smoke test drives a real Chrome/Edge via `puppeteer-core` and covers signup-free login, add to
cart, checkout, admin order status changes, product creation and the customer list. It expects the
app on `http://localhost:3100` (override with `E2E_BASE_URL`) and writes screenshots to a temp folder.
