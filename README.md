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

Orders, newsletter sign-ups and contact messages are written to `data/*.json`. That works on a single server;
for serverless hosting (e.g. Vercel) swap the read/write functions in `lib/orders.ts` and the two API routes
for a database and an email provider. All product reads go through `lib/commerce.ts`, so moving the
catalogue to Shopify / Medusa / a CMS means changing that one file.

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
