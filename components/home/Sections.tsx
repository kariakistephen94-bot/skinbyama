"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, Truck, ShieldCheck, MessageCircle, MapPin } from "lucide-react";
import { bundleInStock, defaultVariant, getBundles, getByTag, getCategory, getProduct } from "@/lib/commerce";
import { brand } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { naira } from "@/lib/format";
import { ProductCard } from "@/components/product/ProductCard";
import { PackShot } from "@/components/product/PackShot";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";

export function Bestsellers() {
  const items = getByTag("bestseller", 4);
  return (
    <Reveal as="section" className="container-x py-24 lg:py-36" stagger={0.06}>
      <SectionHeading
        eyebrow="Most loved"
        title={<>The bestsellers</>}
        action={<Link href="/shop?tag=bestseller" className="link-underline text-[12px] tracking-[0.2em] text-espresso uppercase">Shop all bestsellers</Link>}
      />
      <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
        {items.map((p, i) => (
          <div data-reveal key={p.id}>
            <ProductCard product={p} priority={i < 2} />
          </div>
        ))}
      </div>
    </Reveal>
  );
}

const ritual = [
  { step: "01", verb: "Cleanse", slug: "black-clay-cleansing-bar", copy: "Work the bar into a lather under warm water. Take your time. This part of the day is yours." },
  { step: "02", verb: "Smooth", slug: "golden-hour-body-lotion", copy: "Smooth lotion or cream over skin that is still a little damp, from shoulders to ankles." },
  { step: "03", verb: "Scent", slug: "ama-eau-de-parfum", copy: "Finish at the pulse points: wrists, throat, the inside of the elbow. Over a matching lotion, the two read as one." },
];

export function Ritual() {
  return (
    <section className="bg-night py-24 text-espresso lg:py-36">
      <Reveal className="container-x">
        <div className="mb-16 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-end">
          <div>
            <p data-reveal className="eyebrow !text-sand">The ritual</p>
            <h2 data-reveal className="display mt-4 text-[clamp(2.6rem,5.5vw,5rem)] !text-espresso">
              Wash. Smooth. <em className="text-sand">Scent.</em> In that order.
            </h2>
          </div>
          <p data-reveal className="max-w-md text-[15px] leading-relaxed text-espresso/70 lg:justify-self-end">
            Everything here is made to layer. Follow all three, or start with the one you would miss most.
          </p>
        </div>
        <ol className="grid grid-cols-1 gap-px bg-gold/15 md:grid-cols-3">
          {ritual.map((r) => {
            const p = getProduct(r.slug);
            if (!p) return null;
            return (
              <li data-reveal key={r.step} className="group bg-night transition-colors duration-700 hover:bg-cream">
                <Link href={`/product/${p.slug}`} className="block p-6 lg:p-10">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] tracking-[0.24em] text-sand">{r.step}</span>
                    <span className="text-[11px] tracking-[0.2em] text-espresso/50 uppercase">{getCategory(p.category)?.name}</span>
                  </div>
                  <div className="relative my-8 grid aspect-square place-items-center overflow-hidden rounded-t-full stage">
                    <PackShot form={p.form} color={p.color} accent={p.accent} label={p.name} className="h-[80%] w-auto transition-transform duration-[1.2s] ease-[var(--ease-luxe)] group-hover:-translate-y-2 group-hover:scale-105" />
                  </div>
                  <h3 className="display text-[44px] !text-espresso">{r.verb}</h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-espresso/70">{r.copy}</p>
                  <p className="mt-6 flex items-center justify-between border-t border-gold/20 pt-4 text-[13px]">
                    <span>{p.name}</span>
                    <span className="flex items-center gap-2 text-sand">
                      {naira(p.variants[0].price)} <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ol>
      </Reveal>
    </section>
  );
}

export function SignatureScent() {
  const p = getProduct("ama-eau-de-parfum");
  const add = useCart((s) => s.add);
  if (!p) return null;
  return (
    <section className="container-x py-24 lg:py-36">
      <Reveal className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div data-reveal className="relative aspect-[4/5] overflow-hidden stage sm:aspect-[5/5]">
          <div className="absolute left-1/2 top-[10%] h-[80%] w-[70%] -translate-x-1/2 rounded-t-full border border-gold/25 bg-espresso/[0.03]" />
          <div className="absolute inset-[8%]">
            <PackShot form={p.form} color={p.color} accent={p.accent} label={p.name} className="h-full w-full" />
          </div>
          <p className="absolute bottom-6 left-6 text-[11px] tracking-[0.24em] text-clay uppercase">Eau de parfum · 50ml / 100ml</p>
        </div>
        <div>
          <p data-reveal className="eyebrow">The signature</p>
          <h2 data-reveal className="display mt-4 text-[clamp(3rem,6vw,6rem)]">
            Ama <em className="text-cocoa">Eau de Parfum</em>
          </h2>
          <p data-reveal className="mt-6 max-w-md text-[16px] leading-relaxed text-ink/70">{p.description}</p>
          <div data-reveal className="mt-10 flex flex-wrap items-center gap-6">
            <button
              className="btn-primary"
              disabled={!p.inStock}
              onClick={() => {
                add(p.id, defaultVariant(p).id);
              }}
            >
              {p.inStock ? `Add to bag — ${naira(defaultVariant(p).price)}` : "Sold out"}
            </button>
            <Link href={`/product/${p.slug}`} className="link-underline text-[12px] tracking-[0.2em] text-espresso uppercase">
              Discover the scent
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function NewArrivals() {
  const items = getByTag("new", 8);
  const scroller = useRef<HTMLDivElement>(null);
  const nudge = (dir: number) => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <Reveal as="section" className="py-24 lg:py-32">
      <div className="container-x">
        <SectionHeading
          eyebrow="Just arrived"
          title={<>New arrivals</>}
          action={
            <div className="flex gap-2">
              <button onClick={() => nudge(-1)} aria-label="Previous" className="grid h-12 w-12 place-items-center border border-espresso/20 transition-colors hover:bg-espresso hover:text-night">
                <ArrowLeft size={16} strokeWidth={1.4} />
              </button>
              <button onClick={() => nudge(1)} aria-label="Next" className="grid h-12 w-12 place-items-center border border-espresso/20 transition-colors hover:bg-espresso hover:text-night">
                <ArrowRight size={16} strokeWidth={1.4} />
              </button>
            </div>
          }
        />
      </div>
      <div ref={scroller} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 no-scrollbar sm:scroll-px-8 sm:px-8 lg:gap-6 lg:scroll-px-12 lg:px-12">
        {items.map((p) => (
          <div data-reveal key={p.id} className="w-[68vw] shrink-0 snap-start sm:w-[40vw] lg:w-[23vw]">
            <ProductCard product={p} />
          </div>
        ))}
        <Link href="/shop?sort=newest" className="grid w-[50vw] shrink-0 snap-start place-items-center bg-linen sm:w-[30vw] lg:w-[18vw]">
          <span className="display text-center text-[32px]">
            See everything
            <br />
            <em className="text-cocoa">that&apos;s new</em>
          </span>
        </Link>
      </div>
    </Reveal>
  );
}

export function Bundles() {
  const sets = getBundles();
  const add = useCart((s) => s.add);
  return (
    <Reveal as="section" className="container-x scroll-mt-24 py-24 lg:py-32" stagger={0.1}>
      <div id="bundles" className="scroll-mt-28" />
      <SectionHeading eyebrow="Sets" title={<>Made to be <em className="text-cocoa">worn together</em></>} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {sets.map((b) => {
          const saving = b.compareAt - b.price;
          return (
            <article data-reveal key={b.id} className="group flex flex-col bg-cream sm:flex-row">
              <div className="relative flex aspect-[4/3] items-end justify-center bg-linen px-4 pb-2 pt-6 sm:aspect-auto sm:min-h-[340px] sm:w-[55%]">
                {b.items.map((p, i) => (
                  <div key={p.id} className="-mx-[9%] h-[92%] w-[52%] transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:-translate-y-2" style={{ transitionDelay: `${i * 60}ms` }}>
                    <PackShot form={p.form} color={p.color} accent={p.accent} label={p.name} className="h-full w-full" />
                  </div>
                ))}
              </div>
              <div className="flex flex-1 flex-col p-6 lg:p-8">
                <h3 className="display text-[32px]">{b.name}</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-ink/70">{b.description}</p>
                <ul className="mt-5 space-y-1.5 text-[13px] text-clay">
                  {b.items.map((p) => (
                    <li key={p.id} className="flex justify-between gap-4">
                      <Link href={`/product/${p.slug}`} className="link-underline">{p.name}</Link>
                      <span>{p.variants[0].label}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-8">
                  <p className="flex items-baseline gap-3">
                    <span className="text-[22px] text-espresso">{naira(b.price)}</span>
                    {saving > 0 && <span className="text-[13px] text-clay line-through">{naira(b.compareAt)}</span>}
                  </p>
                  {saving > 0 && <p className="text-[12px] text-clay">Save {naira(saving)} vs. buying separately</p>}
                  <button
                    className="btn-primary mt-5 w-full"
                    disabled={!bundleInStock(b.items)}
                    onClick={() => {
                      add(b.id, "set");
                    }}
                  >
                    {bundleInStock(b.items) ? "Add set to bag" : "Sold out"}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Reveal>
  );
}

export function StoryTeaser() {
  return (
    <section className="relative overflow-hidden bg-linen py-24 lg:py-40">
      <svg aria-hidden viewBox="0 0 200 300" className="pointer-events-none absolute -left-10 top-10 h-[120%] w-auto opacity-[0.35] lg:left-[4%]">
        {Array.from({ length: 7 }).map((_, i) => (
          <path key={i} d="M0 0 Q 22 32 0 90 Q -22 32 0 0" fill="#c39a5b" transform={`translate(${100 + (i % 2 ? 18 : -18)} ${30 + i * 36}) rotate(${i % 2 ? 40 : -40})`} />
        ))}
        <path d="M100 20 C 110 120 90 200 100 300" stroke="#c39a5b" strokeWidth="2" fill="none" />
      </svg>
      <Reveal className="container-x relative grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div />
        <div>
          <p data-reveal className="eyebrow">Our story</p>
          <h2 data-reveal className="display mt-5 text-[clamp(2.6rem,5vw,4.8rem)]">
            Care, made <em className="text-cocoa">personal.</em>
          </h2>
          <p data-reveal className="mt-8 max-w-xl text-[17px] leading-[1.8] text-ink/75">
            Skin by Ama carries a real name, and that changes how we work. Everything in the collection is something Ama would reach for herself, chosen to make
            ordinary care feel like the best part of the day. No miracles, no noise. Just good things, used often.
          </p>
          <Link data-reveal href="/about" className="btn-ghost mt-10">Read our story <ArrowRight size={14} /></Link>
        </div>
      </Reveal>
    </section>
  );
}

export function TrustStrip() {
  const items = [
    { icon: Truck, title: "Lagos delivery", copy: brand.shipping.lagos.eta },
    { icon: MapPin, title: "Nationwide", copy: `Outside Lagos · ${brand.shipping.outside.eta}` },
    { icon: ShieldCheck, title: "Pay securely", copy: "Card, transfer or USSD via Paystack" },
    { icon: MessageCircle, title: "Ask us anything", copy: "A person reads every message" },
  ];
  return (
    <section className="border-y border-espresso/10">
      <div className="container-x grid grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, copy }, i) => (
          <div key={title} className={`flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:gap-4 lg:py-10 ${i % 2 ? "pl-4 sm:pl-6" : "pr-4"} ${i > 0 ? "lg:border-l lg:border-espresso/10 lg:pl-8" : ""}`}>
            <Icon size={22} strokeWidth={1.2} className="shrink-0 text-cocoa" />
            <div>
              <p className="text-[13px] font-medium text-espresso">{title}</p>
              <p className="text-[12px] text-clay">{copy}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
