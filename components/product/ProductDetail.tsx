"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Truck, RotateCcw, ShieldCheck } from "lucide-react";
import type { Product } from "@/lib/types";
import { defaultVariant, getCategory, getRelated } from "@/lib/commerce";
import { brand } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { cn, naira } from "@/lib/format";
import { ProductCard, ProductImage } from "./ProductCard";
import { PurchaseControls } from "./PurchaseControls";

const angles = ["front", "detail", "side"] as const;

export function ProductDetail({ product }: { product: Product }) {
  const cat = getCategory(product.category)!;
  const [active, setActive] = useState(0);
  // Every uploaded photo, or the illustrated pack from three angles when there are none.
  const views: { key: string; angle: (typeof angles)[number]; src?: string }[] = product.images?.length
    ? product.images.map((src) => ({ key: src, angle: "front", src }))
    : angles.map((a) => ({ key: a, angle: a }));
  const view = views[active] ?? views[0];
  const [showBar, setShowBar] = useState(false);
  const purchaseRef = useRef<HTMLDivElement>(null);
  const add = useCart((s) => s.add);
  const related = getRelated(product, 4);

  useEffect(() => {
    const el = purchaseRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div className="container-x pt-6 lg:pt-10">
        <nav aria-label="Breadcrumb" className="mb-6 text-[12px] tracking-wide text-clay">
          <Link href="/" className="link-underline">Home</Link> <span className="mx-2">/</span>
          <Link href={`/shop/${cat.slug}`} className="link-underline">{cat.name}</Link> <span className="mx-2">/</span>
          <span className="text-espresso">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          {/* Gallery */}
          <div className="lg:sticky lg:top-[96px] lg:self-start">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[84px_1fr]">
              <div className={cn("order-2 flex flex-wrap content-start gap-3 lg:order-1 lg:flex-col lg:flex-nowrap", views.length < 2 && "invisible")} role="tablist" aria-label="Product images">
                {views.map((v, i) => (
                  <button
                    key={v.key}
                    role="tab"
                    aria-selected={active === i}
                    aria-label={v.src ? `View photo ${i + 1}` : `View ${v.angle}`}
                    onClick={() => setActive(i)}
                    className={cn("relative aspect-[4/5] w-[72px] overflow-hidden border transition-colors lg:w-full", active === i ? "border-espresso" : "border-transparent opacity-70 hover:opacity-100")}
                    style={{ background: cat.tone }}
                  >
                    <div className={cn("absolute", v.angle === "detail" ? "inset-0" : "inset-[8%]")}>
                      <ProductImage product={product} angle={v.angle} src={v.src} sizes="84px" />
                    </div>
                  </button>
                ))}
              </div>
              <div className="relative order-1 aspect-[4/5] overflow-hidden lg:order-2" style={{ background: cat.tone }}>
                <div className="absolute left-1/2 top-[12%] h-[76%] w-[64%] -translate-x-1/2 rounded-t-full bg-espresso/[0.05]" />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className={cn("absolute", view.angle === "detail" ? "inset-0" : "inset-[7%]")}
                  >
                    <ProductImage product={product} angle={view.angle} src={view.src} sizes="(min-width: 1024px) 55vw, 100vw" />
                  </motion.div>
                </AnimatePresence>
                {product.tags.includes("bestseller") && (
                  <span className="absolute left-4 top-4 bg-bone/90 px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-espresso uppercase">Bestseller</span>
                )}
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="pb-10">
            <p className="eyebrow">{cat.name}</p>
            <h1 className="display mt-4 text-[clamp(2.6rem,5vw,4.4rem)]">{product.name}</h1>
            <p className="mt-5 text-[16px] leading-relaxed text-ink/75">{product.summary}</p>

            <div ref={purchaseRef} className="mt-8 border-t border-espresso/10 pt-8">
              <PurchaseControls product={product} />
            </div>

            <ul className="mt-8 grid gap-3 text-[13px] text-ink/75">
              <li className="flex items-center gap-3"><Truck size={17} strokeWidth={1.3} className="text-cocoa" /> Lagos {brand.shipping.lagos.eta} · Nationwide {brand.shipping.outside.eta}</li>
              <li className="flex items-center gap-3"><ShieldCheck size={17} strokeWidth={1.3} className="text-cocoa" /> Secure payment by card, transfer or USSD</li>
              <li className="flex items-center gap-3"><RotateCcw size={17} strokeWidth={1.3} className="text-cocoa" /> Unopened items can be returned — <Link href="/shipping" className="underline underline-offset-4">see policy</Link></li>
            </ul>

            <div className="mt-10 border-t border-espresso/10">
              <Accordion title="Description" defaultOpen>
                <p>{product.description}</p>
              </Accordion>
              <Accordion title="How to use">
                {product.howToUse ? (
                  <p>{product.howToUse}</p>
                ) : (
                  <p>Please follow the directions printed on the pack. Need guidance? <Link href="/contact" className="underline underline-offset-4">Ask us</Link> — we&apos;re happy to help.</p>
                )}
              </Accordion>
              <Accordion title="Ingredients">
                {product.ingredients?.length ? (
                  <p>{product.ingredients.join(", ")}</p>
                ) : (
                  <p>The full ingredient list is printed on the packaging. If you have allergies or sensitivities, <Link href="/contact" className="underline underline-offset-4">contact us</Link> before ordering and we&apos;ll share it with you.</p>
                )}
              </Accordion>
              <Accordion title="Delivery & returns">
                <p>
                  Lagos: {brand.shipping.lagos.eta} ({naira(brand.shipping.lagos.fee)}). Outside Lagos: {brand.shipping.outside.eta} ({naira(brand.shipping.outside.fee)}). Free delivery on orders over{" "}
                  {naira(brand.freeShippingThreshold)}. <Link href="/shipping" className="underline underline-offset-4">Full policy</Link>.
                </p>
              </Accordion>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="container-x mt-20 border-t border-espresso/10 pt-16" aria-labelledby="reviews">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="eyebrow">Reviews</p>
            <h2 id="reviews" className="display mt-4 text-[44px]">What customers say</h2>
          </div>
          <div className="flex flex-col items-start justify-center bg-cream p-8 lg:p-12">
            <p className="text-[16px] text-espresso">No reviews yet.</p>
            <p className="mt-2 max-w-md text-[14px] text-clay">
              We only publish reviews from verified customers. Bought {product.name}? We&apos;d love to hear how it fits into your ritual.
            </p>
            <Link href={`/contact?topic=review&product=${product.slug}`} className="btn-ghost mt-6">Share your experience</Link>
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="container-x mt-24" aria-labelledby="related">
        <div className="mb-10 flex items-end justify-between">
          <h2 id="related" className="display text-[clamp(2.2rem,4vw,3.6rem)]">Pairs well with</h2>
          <Link href={`/shop/${cat.slug}`} className="link-underline hidden text-[12px] tracking-[0.2em] text-espresso uppercase sm:inline">More {cat.name}</Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Sticky mobile / scrolled purchase bar */}
      <AnimatePresence>
        {showBar && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 z-30 border-t border-espresso/10 bg-bone/95 backdrop-blur-lg"
          >
            <div className="container-x flex items-center gap-4 py-3">
              <div className="hidden h-12 w-10 shrink-0 sm:block" style={{ background: cat.tone }}>
                <ProductImage product={product} sizes="40px" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] text-espresso">{product.name}</p>
                <p className="text-[12px] text-clay">{defaultVariant(product).label} · {naira(defaultVariant(product).price)}</p>
              </div>
              <button disabled={!product.inStock} onClick={() => add(product.id, defaultVariant(product).id)} className="btn-primary h-11 px-5">
                <Plus size={14} /> {product.inStock ? "Add" : "Sold out"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Accordion({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-espresso/10">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between py-5 text-left text-[13px] tracking-[0.16em] text-espresso uppercase">
        {title}
        <Plus size={16} strokeWidth={1.4} className={cn("transition-transform duration-500", open && "rotate-45")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <div className="pb-6 text-[15px] leading-relaxed text-ink/75">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
