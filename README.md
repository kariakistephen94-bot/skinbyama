# Skin by Ama: online shop

A body care, perfume and supplement shop that sells products from many brands.

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · React Three Fiber (hero) · Framer Motion · Zustand · Lucide.

## Run

```bash
npm install
npm run dev          # shop: http://localhost:3100, dashboard: http://admin.localhost:3100
npm run build && npm start
```

On slow connections Node can time out reaching npm/Google Fonts. Prefix commands with
`NODE_OPTIONS=--no-network-family-autoselection` if installs or font downloads hang.

## Before launch — replace placeholders

| What | Where |
| --- | --- |
| **Product catalogue** (names, prices, sizes, copy) — currently placeholders written for the design build | `lib/catalog.ts` |
| **Copy that must match the real products**: every texture, scent and sensory line, plus "we pack and send your order ourselves" and "The products are made by other companies" (FAQ, About). Voice and claim rules are in `docs/COPY-GUIDE.md` | `lib/catalog.ts`, `app/faq/page.tsx` |
| Product photography — drop files into `public/products/` and add `images: ["/products/x-front.jpg", "/products/x-detail.jpg", "/products/x-side.jpg"]` to a product. Until then, art-directed illustrated pack shots are shown | `lib/catalog.ts` |
| Ingredients / how-to-use — **only add text verified against the pack** | `lib/catalog.ts` |
| Contact email, phone, WhatsApp, Instagram handle | `brand` in `lib/catalog.ts` |
| Delivery fees, ETAs, free-delivery threshold | `brand.shipping` in `lib/catalog.ts` |
| Returns policy wording | `app/shipping/page.tsx`, `app/faq/page.tsx` |
| Brand story copy | `app/about/page.tsx` |

## Payments (Paystack)

Copy `.env.example` to `.env.local` and set `PAYSTACK_SECRET_KEY` (use `sk_test_…` first).

- Checkout posts to `/api/orders`, which **re-prices the bag on the server** from the catalogue, saves the order, and starts a Paystack transaction.
- The customer pays on Paystack's hosted page and returns to `/order/[ref]`, which verifies the payment server-side (amount + currency checked) before marking it paid.
- With no key set, checkout clearly says online payment isn't enabled, saves the order as `pending_payment`, and tells the customer you'll contact them — nothing is charged.

## Order emails and receipts

Emails go through [Resend](https://resend.com) (`lib/email.ts`). To turn them on:

1. In Resend, add your domain under Domains and create the DNS records it shows.
2. Create an API key and set `RESEND_API_KEY`, and `EMAIL_FROM` to an address on that domain (see `.env.example`), locally and in Vercel.
3. Optional: set `ORDER_NOTIFY_EMAIL` to be told about orders yourself.

| When | Shopper gets |
| --- | --- |
| Order placed while Paystack is off | "We've received your order" |
| Payment confirmed by Paystack, or "Mark as paid" in the dashboard | "Payment confirmed", with a link to the receipt |

With Paystack on, nothing is sent until the payment succeeds. A failed email is logged (`[email]`) and never blocks an order.
Paid orders have a **Download receipt** button on `/order/[ref]` (a PDF made by `lib/receipt.ts`). Both need Supabase connected, except the first email.

## Backend (Supabase)

The store runs in two modes:

- **Demo mode** (no Supabase keys): the static catalogue in `lib/catalog.ts`, nothing stored, and an open `/admin` with generated demo data. This is how it worked before Supabase was added.
- **Live mode** (Supabase keys set): the catalogue, orders, customers, contact messages and newsletter sign-ups live in Postgres, and `/admin` needs a login and shows real data.

### What's in the database

The schema is in `supabase/migrations/`: `…_store.sql`, then `…_product_brand.sql` (adds the maker's name to products).
Until the second one has run, everything works except saving a brand.


| Table | Holds | Who can read / write |
| --- | --- | --- |
| `categories`, `products`, `variants`, `bundles`, `bundle_items`, `store_settings` | The catalogue, sizes with stock, sets, and editable contact details and delivery fees | Anyone reads (hidden products only for admins); admins write |
| `customers`, `orders`, `order_lines` | Orders, priced on the server | Storefront server writes (secret key); admins read and manage |
| `contact_messages`, `newsletter_subscribers` | Contact form and newsletter | Storefront server writes; admins read |
| `admin_users` | Who can use the dashboard | Managed with `npm run admin:create` |

Row level security is on for every table. Database functions handle the parts that must be atomic:
`create_order`, `apply_payment` (checks the amount against the saved total; idempotent),
`set_order_status` and `adjust_stock`. Stock goes down when an order is paid (a set counts as one of each product in it) and back up if it is cancelled or refunded.
Product photos go to the public `product-images` storage bucket; only admins can upload.

### Set up a hosted project

The app uses the new API keys only for the server: the legacy `service_role` key is not read. (The legacy `anon` key still works as a fallback for the public key, but use the publishable key.)

1. Create a project at supabase.com. Under Project Settings → API Keys, copy the URL, the publishable key (`sb_publishable_…`) and a secret key (`sb_secret_…`) into `.env.local` (see `.env.example`) and into your Vercel environment variables.
2. Apply the schema: `supabase link --project-ref <ref>` then `supabase db push` (or paste the migration into the SQL editor).
3. Copy the built-in catalogue into the database: `npm run db:seed`. It only adds what's missing, so it never overwrites dashboard edits. Starting stock is 24 per size: set real counts in the dashboard.
4. Create your dashboard login: `npm run admin:create -- you@yourdomain.com 'a-long-password'`.
5. In Supabase → Authentication → Providers, turn off "Allow new users to sign up". Admins are only created with the command above.
6. With Paystack on, set the webhook URL to `https://<your-site>/api/paystack/webhook` so payments are recorded even if the shopper closes the tab.

### Run it locally

Needs Docker and the Supabase CLI.

```bash
supabase start        # local Postgres, Auth and Storage (API on http://127.0.0.1:55321)
supabase status -o env  # copy API_URL, PUBLISHABLE_KEY and SECRET_KEY into .env.local
npm run db:seed
npm run admin:create -- admin@example.test 'a-long-password'
npm run dev
```

`supabase db reset` rebuilds the local database from the migration (then seed and create the admin again).

### How the shop reads it

All product reads still go through `lib/commerce.ts`. The root layout loads the catalogue from Supabase on the server
(`lib/supabase/catalog.ts`, cached under the `catalog` tag, re-read at most every 5 minutes) and hands it to
`<CatalogProvider>`, so client components keep reading products synchronously. Dashboard edits refresh the cache straight away.
If the database is empty or can't be reached, the shop falls back to the built-in catalogue.

## Admin dashboard

The dashboard has its own address: `admin.skinbyama.com` in production, `admin.localhost:3100` locally. It is the same app and
the same deployment as the shop; `middleware.ts` sends each host to its part. On that address the pages have no `/admin` in them
(`admin.skinbyama.com/orders`, `/login`); older `/admin/…` links redirect. To set it up in production:

1. Vercel → Project → Settings → Domains: add `admin.skinbyama.com`, and add the DNS record Vercel shows.
2. Once it opens, set `NEXT_PUBLIC_ADMIN_URL=https://admin.skinbyama.com` for the Production environment (and check that
   `NEXT_PUBLIC_SITE_URL` is the shop's address), then redeploy. From then on `/admin` on the shop redirects there.

`/admin`: overview (revenue, orders, average order, new customers, sales by category, payment mix, delivery zones, recent orders, low stock), orders (search, filters, detail, status changes), products (add, edit, photos, hide from the shop, delete, stock per size), customers (spend, order history), inbox (contact messages and newsletter sign-ups, CSV export) and settings (contact details, delivery fees, free-delivery threshold).

- **Live mode:** sign in at `/admin/login`. Every change is saved and the shop updates straight away. Signed-out visitors are redirected to the login page (`middleware.ts`).
- **Demo mode:** generated demo data from `lib/admin/demo.ts`, no login, and changes reset on reload. The UI labels this on every page.
- The admin pages are excluded from search indexing (`robots: noindex`).

## Structure

```
app/                     routes (home, shop, shop/[category], brands, product/[slug], checkout, order/[ref], about, contact, faq, shipping, api/*)
components/home          3D category display, categories, bestsellers, brands, new in, sets, delivery facts
components/product       PackShot, ProductCard, QuickView, PurchaseControls, ProductDetail
components/cart          CartDrawer, Checkout
components/shop          ShopView (search, filters, sort)
lib/                     catalog, catalogue store, commerce layer, cart store, orders, Paystack, formatting
lib/supabase             Supabase clients, catalogue loader, row mappers
lib/admin                dashboard types, live data loader, demo data
app/admin/actions.ts     dashboard writes (server actions)
supabase/                local config and the database migration
scripts/                 db:seed and admin:create
reference/               the competitor screenshots supplied as reference
```

**Brands:** set each product's brand in the dashboard. The Brands menu, the `/brands` page, the brand filter and "Shop by brand" appear once
products from two or more brands are in the shop.

**Brand colours** (from the brand guide): brown `#402400`, black `#171717`, cream `#FDF5EA`, with gold and amber accents. They are the tokens in `app/globals.css`.

**Hero:** `components/three/DisplayScene.tsx` (3D) over still pictures in `public/brand/hero-*.webp`. If you change the scene, take new pictures of it (wide and tall, light and dark), because they show while it loads and on devices that can't run it.

Motion respects `prefers-reduced-motion`.
