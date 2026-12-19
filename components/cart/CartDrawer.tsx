"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, X, ArrowRight } from "lucide-react";
import { useCart, useCartSummary } from "@/lib/cart";
import { getByTag, getCategory } from "@/lib/commerce";
import { brand } from "@/lib/catalog";
import { naira } from "@/lib/format";
import { PackShot } from "@/components/product/PackShot";

export function CartDrawer() {
  const { open, setOpen, setQty, remove, add } = useCart();
  const { items, subtotal, count } = useCartSummary();
  const remaining = Math.max(0, brand.freeShippingThreshold - subtotal);
  const progress = Math.min(1, subtotal / brand.freeShippingThreshold);
  const suggestions = getByTag("bestseller", 6)
    .filter((p) => !items.some((i) => i.productId === p.id) && p.inStock)
    .slice(0, 2);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Shopping bag">
          <motion.div
            className="absolute inset-0 bg-night/75 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col border-l border-gold/20 bg-cream shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-espresso/10 px-6 py-5">
              <h2 className="display text-[28px]">
                Your bag <span className="font-sans text-[13px] tracking-normal text-clay">({count})</span>
              </h2>
              <button onClick={() => setOpen(false)} aria-label="Close bag" className="-mr-2 p-2">
                <X size={22} strokeWidth={1.3} />
              </button>
            </div>

            {items.length > 0 && (
              <div className="border-b border-espresso/10 px-6 py-4">
                <p className="text-[13px] text-espresso">
                  {remaining > 0 ? (
                    <>You&apos;re <strong className="font-semibold">{naira(remaining)}</strong> away from free delivery</>
                  ) : (
                    <>Your order qualifies for free delivery</>
                  )}
                </p>
                <div className="mt-2 h-[2px] w-full bg-espresso/10">
                  <motion.div className="h-full bg-gradient-to-r from-gold to-sand" initial={false} animate={{ width: `${progress * 100}%` }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                  <p className="display text-[34px]">Your bag is empty</p>
                  <p className="mt-3 max-w-[260px] text-[14px] text-clay">Start with a bestseller — our most-loved rituals are a good place to begin.</p>
                  <div className="mt-8 flex flex-col gap-3">
                    <Link href="/shop?tag=bestseller" onClick={() => setOpen(false)} className="btn-primary">Shop bestsellers</Link>
                    <Link href="/shop" onClick={() => setOpen(false)} className="btn-ghost">Browse all</Link>
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-espresso/10">
                  <AnimatePresence initial={false}>
                    {items.map((i) => (
                      <motion.li
                        key={`${i.productId}:${i.variantId}`}
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex gap-4 py-5"
                      >
                        <Link
                          href={i.href}
                          onClick={() => setOpen(false)}
                          className="grid h-[110px] w-[88px] shrink-0 place-items-center"
                          style={{ background: getCategory(i.product.category)?.tone }}
                        >
                          <PackShot form={i.product.form} color={i.product.color} accent={i.product.accent} label={i.product.name} className="h-[92%] w-auto" />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-[15px] text-espresso">{i.product.name}</p>
                              <p className="text-[12px] tracking-wide text-clay">{i.variant.label}</p>
                              {i.bundleItems && <p className="mt-0.5 text-[11px] leading-snug text-clay/80">{i.bundleItems.map((b) => b.name).join(" · ")}</p>}
                            </div>
                            <p className="text-[14px] text-espresso">{naira(i.total)}</p>
                          </div>
                          <div className="mt-auto flex items-center justify-between">
                            <div className="flex h-9 items-center border border-espresso/15">
                              <button aria-label="Decrease quantity" onClick={() => setQty(i.productId, i.variantId, i.quantity - 1)} className="grid h-full w-9 place-items-center hover:bg-linen">
                                <Minus size={13} />
                              </button>
                              <span className="w-8 text-center text-[13px]" aria-live="polite">{i.quantity}</span>
                              <button aria-label="Increase quantity" onClick={() => setQty(i.productId, i.variantId, i.quantity + 1)} className="grid h-full w-9 place-items-center hover:bg-linen">
                                <Plus size={13} />
                              </button>
                            </div>
                            <button onClick={() => remove(i.productId, i.variantId)} className="link-underline text-[12px] tracking-wide text-clay">
                              Remove
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}

              {items.length > 0 && suggestions.length > 0 && (
                <div className="border-t border-espresso/10 py-6">
                  <p className="eyebrow mb-4">Complete the ritual</p>
                  <div className="grid grid-cols-2 gap-3">
                    {suggestions.map((p) => (
                      <div key={p.id} className="bg-linen p-3">
                        <div className="grid aspect-square place-items-center" style={{ background: getCategory(p.category)?.tone }}>
                          <PackShot form={p.form} color={p.color} accent={p.accent} label={p.name} className="h-[88%] w-auto" />
                        </div>
                        <p className="mt-2 truncate text-[13px] text-espresso">{p.name}</p>
                        <div className="mt-1 flex items-center justify-between">
                          <span className="text-[12px] text-clay">{naira(p.variants[0].price)}</span>
                          <button onClick={() => add(p.id, p.variants[0].id)} className="text-[11px] font-medium tracking-[0.16em] text-espresso uppercase underline underline-offset-4">
                            Add
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-espresso/10 bg-linen px-6 py-5">
                <div className="flex justify-between text-[15px] text-espresso">
                  <span>Subtotal</span>
                  <span className="font-medium">{naira(subtotal)}</span>
                </div>
                <p className="mt-1 text-[12px] text-clay">Delivery calculated at checkout.</p>
                <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary mt-4 w-full">
                  Checkout <ArrowRight size={14} />
                </Link>
                <button onClick={() => setOpen(false)} className="mt-3 w-full text-center text-[12px] tracking-[0.16em] text-clay uppercase">
                  Continue shopping
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
