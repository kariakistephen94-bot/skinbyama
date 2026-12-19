# Skin by Ama — storefront

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger · React Three Fiber · Framer Motion · Zustand · Lucide.

## Run

```bash
npm install
npm run dev          # http://localhost:3100 (or $PORT)
npm run build && npm start
```

On slow connections Node can time out reaching npm/Google Fonts. Prefix commands with
`NODE_OPTIONS=--no-network-family-autoselection` if installs or font downloads hang.

## Before launch — replace placeholders

| What | Where |
| --- | --- |
| **Product catalogue** (names, prices, sizes, copy) — currently placeholders written for the design build | `lib/catalog.ts` |
| **Copy that must match the real products**: every texture, scent and sensory line, plus "Everything ordered on this site is packed and sent by us" (FAQ) and "A person reads every message" (home). Voice and claim rules are in `docs/COPY-GUIDE.md` | `lib/catalog.ts`, `app/faq/page.tsx` |
| Product photography — drop files into `public/products/` and add `images: ["/products/x-front.jpg", "/products/x-detail.jpg", "/products/x-side.jpg"]` to a product. Until then, art-directed illustrated pack shots are shown | `lib/catalog.ts` |
| Ingredients / how-to-use — **only add text verified against the pack** | `lib/catalog.ts` |
| Contact email, phone, WhatsApp, Instagram handle | `brand` in `lib/catalog.ts` |
| Delivery fees, ETAs, free-delivery threshold | `brand.shipping` in `lib/catalog.ts` |
| Returns policy wording | `app/shipping/page.tsx`, `app/faq/page.tsx` |
| Brand story copy | `app/about/page.tsx`, `StoryTeaser` in `components/home/Sections.tsx` |

## Payments (Paystack)

Copy `.env.example` to `.env.local` and set `PAYSTACK_SECRET_KEY` (use `sk_test_…` first).

- Checkout posts to `/api/orders`, which **re-prices the bag on the server** from the catalogue, saves the order, and starts a Paystack transaction.
- The customer pays on Paystack's hosted page and returns to `/order/[ref]`, which verifies the payment server-side (amount + currency checked) before marking it paid.
- With no key set, checkout clearly says online payment isn't enabled, saves the order as `pending_payment`, and tells the customer you'll contact them — nothing is charged.

## Data

**Demo mode: nothing is stored.** Checkout prices and validates the order on the server and shows the
confirmation, but the order only lives in the shopper's browser tab. The newsletter and contact forms
check the input and confirm without saving or sending anything. Before taking real orders, connect a
database in `lib/orders.ts` and an email provider in `app/api/newsletter` and `app/api/contact`.

All product reads go through `lib/commerce.ts`, so moving the catalogue to Shopify / Medusa / a CMS means
changing that one file.

## Admin dashboard (demo)

`/admin` is a store admin for presenting to the client: overview (revenue, orders, average order, new customers, sales by category, payment mix, delivery zones, recent orders, low stock), orders (search, status filters, order detail, status changes), products (stock per variant) and customers (spend, order history).

- **All figures are demo data**, generated from a fixed seed in `lib/admin/demo.ts` from the real catalogue. Customer names are fictional and emails use `example.com`. The UI labels this on every page.
- Status and stock changes live only in the browser tab and reset on reload. Nothing is stored.
- There is **no login**: anyone with the link can open it. Add authentication and replace `lib/admin/demo.ts` with real order queries before using it for a live store.
- The page is excluded from search indexing (`robots: noindex`).

## Structure

```
app/                     routes (home, shop, shop/[category], product/[slug], checkout, order/[ref], about, contact, faq, shipping, api/*)
components/home          hero, category showcase, bestsellers, ritual, signature scent, new arrivals, sets, story
components/three         HeroStage — cinematic R3F hero (refractive glass flacon, scroll-driven), lazy-loaded with an SVG fallback
components/product       PackShot, ProductCard, QuickView, PurchaseControls, ProductDetail
components/cart          CartDrawer, Checkout
components/shop          ShopView (search, filters, sort)
lib/                     catalog, commerce layer, cart store, orders, Paystack, formatting
reference/               the competitor screenshots supplied as reference
```

Motion respects `prefers-reduced-motion` (3D stops animating, GSAP reveals and pinning are skipped).
