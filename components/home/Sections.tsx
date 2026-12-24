"use client";

import Link from "next/link";
import { MapPin, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { bundleInStock, getBrands, getBundles, getByCategory, getByTag, getCategories } from "@/lib/commerce";
import { brand } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { naira } from "@/lib/format";
import { ProductCard, ProductThumb } from "@/components/product/ProductCard";

function Heading({ title, href, more }: { title: string; href?: string; more?: string }) {
  return (
    <div className="mb-5 flex items-baseline justify-between gap-4 lg:mb-7">
      <h2 className="display text-[clamp(1.5rem,2.6vw,2.1rem)]">{title}</h2>
      {href && <Link href={href} className="shrink-0 text-[14px] font-medium text-espresso underline underline-offset-4 hover:text-sand">{more ?? "See all"}</Link>}
    </div>
  );
}

export function Categories() {
  return (
    <section className="container-x pt-12 lg:pt-16">
      <Heading title="Shop by category" />
      <ul className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 no-scrollbar sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:px-0">
        {getCategories().map((c) => {
          const items = getByCategory(c.slug);
          return (
            <li key={c.slug} className="w-[132px] shrink-0 snap-start lg:w-auto">
              <Link href={`/shop/${c.slug}`} className="group block">
                <div className="relative grid aspect-square place-items-center overflow-hidden rounded-lg bg-linen transition-colors group-hover:bg-umber">
                  {items[0] && <ProductThumb product={items[0]} sizes="180px" className="h-[84%] w-auto" />}
                </div>
                <p className="mt-2 text-[14px] font-semibold text-espresso">{c.name}</p>
                <p className="text-[13px] text-clay">{items.length} {items.length === 1 ? "product" : "products"}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** A grid of products carrying a label. Hidden when nothing has it. */
export function TaggedProducts({ tag, title }: { tag: "bestseller" | "new"; title: string }) {
  const items = getByTag(tag, 8);
  if (!items.length) return null;
  return (
    <section className="container-x pt-14 lg:pt-20">
      <Heading title={title} href={`/shop?tag=${tag}`} />
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
        {items.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}

/** Shown once products have brands (set in the dashboard). */
export function Brands() {
  const brands = getBrands();
  if (brands.length < 2) return null;
  return (
    <section className="container-x pt-14 lg:pt-20">
      <Heading title="Shop by brand" href="/brands" more="All brands" />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {brands.slice(0, 12).map((b) => (
          <li key={b.slug}>
            <Link href={`/shop?brand=${b.slug}`} className="grid h-24 place-items-center rounded-lg border border-espresso/15 px-3 text-center text-[17px] font-bold leading-tight tracking-tight text-espresso transition-colors hover:border-espresso">
              {b.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Bundles() {
  const sets = getBundles();
  const add = useCart((s) => s.add);
  if (!sets.length) return null;
  return (
    <section id="bundles" className="container-x scroll-mt-40 pt-14 lg:pt-20">
      <Heading title="Buy together and save" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {sets.map((b) => {
          const saving = b.compareAt - b.price;
          return (
            <article key={b.id} className="flex flex-col gap-5 rounded-xl border border-espresso/15 p-4 sm:flex-row sm:p-5">
              <div className="flex gap-2 sm:w-[44%]">
                {b.items.map((p) => (
                  <div key={p.id} className="relative grid aspect-[3/4] min-w-0 flex-1 place-items-center overflow-hidden rounded-md bg-linen">
                    <ProductThumb product={p} sizes="140px" className="h-[86%] w-full" />
                  </div>
                ))}
              </div>
              <div className="flex flex-1 flex-col">
                <h3 className="text-[18px] font-bold tracking-tight text-espresso">{b.name}</h3>
                <ul className="mt-2 space-y-1 text-[14px] text-clay">
                  {b.items.map((p) => (
                    <li key={p.id}>
                      <Link href={`/product/${p.slug}`} className="hover:text-espresso hover:underline">{p.brand ? `${p.brand} ` : ""}{p.name}</Link>, {p.variants[0].label}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 flex flex-wrap items-baseline gap-x-2.5">
                  <span className="text-[20px] font-bold text-espresso">{naira(b.price)}</span>
                  {saving > 0 && <span className="text-[14px] text-clay line-through">{naira(b.compareAt)}</span>}
                  {saving > 0 && <span className="rounded bg-promo px-1.5 py-0.5 text-[12px] font-semibold text-promo-ink">Save {naira(saving)}</span>}
                </p>
                <button className="btn-primary mt-4 w-full sm:mt-auto" disabled={!bundleInStock(b.items)} onClick={() => add(b.id, "set")}>
                  {bundleInStock(b.items) ? "Add set to bag" : "Sold out"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function Services() {
  const items = [
    { icon: Truck, title: "Lagos delivery", copy: brand.shipping.lagos.eta },
    { icon: MapPin, title: "Delivery outside Lagos", copy: brand.shipping.outside.eta },
    { icon: ShieldCheck, title: "Secure payment", copy: "Card, transfer or USSD with Paystack" },
    { icon: MessageCircle, title: "Need help choosing?", copy: "Send us a message", href: "/contact" },
  ];
  return (
    <section className="container-x pt-14 lg:pt-20">
      <ul className="grid grid-cols-1 gap-x-6 gap-y-5 rounded-xl bg-cream p-6 sm:grid-cols-2 lg:grid-cols-4 lg:p-8">
        {items.map(({ icon: Icon, title, copy, href }) => (
          <li key={title} className="flex items-start gap-3">
            <Icon size={22} strokeWidth={1.7} className="mt-0.5 shrink-0 text-sand" />
            <div className="text-[14px]">
              <p className="font-semibold text-espresso">{title}</p>
              <p className="text-clay">{href ? <Link href={href} className="underline underline-offset-4">{copy}</Link> : copy}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
