"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Minus, Plus } from "lucide-react";
import type { Product } from "@/lib/types";
import { useCart } from "@/lib/cart";
import { defaultVariant } from "@/lib/commerce";
import { cn, naira } from "@/lib/format";

export function QuantityStepper({ value, onChange, className }: { value: number; onChange: (n: number) => void; className?: string }) {
  return (
    <div className={cn("flex h-12 items-center border border-espresso/20", className)}>
      <button type="button" aria-label="Decrease quantity" onClick={() => onChange(Math.max(1, value - 1))} className="grid h-full w-11 place-items-center hover:bg-linen">
        <Minus size={14} />
      </button>
      <span className="w-10 text-center text-[14px]" aria-live="polite" aria-label={`Quantity ${value}`}>{value}</span>
      <button type="button" aria-label="Increase quantity" onClick={() => onChange(Math.min(20, value + 1))} className="grid h-full w-11 place-items-center hover:bg-linen">
        <Plus size={14} />
      </button>
    </div>
  );
}

export function PurchaseControls({ product, onAdded, compact = false }: { product: Product; onAdded?: () => void; compact?: boolean }) {
  const [variantId, setVariantId] = useState(defaultVariant(product).id);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);
  const variant = product.variants.find((v) => v.id === variantId)!;

  const available = product.inStock && !variant.soldOut;

  function handleAdd() {
    add(product.id, variantId, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
    onAdded?.();
  }

  return (
    <div>
      <p className={cn("text-espresso", compact ? "text-[20px]" : "text-[24px]")}>{naira(variant.price * qty)}</p>
      {product.variants.length > 1 && (
        <fieldset className="mt-6">
          <legend className="eyebrow mb-3">Size</legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <label
                key={v.id}
                className={cn(
                  "cursor-pointer border px-5 py-3 text-[13px] tracking-wide transition-colors",
                  v.id === variantId ? "border-espresso bg-espresso text-night" : "border-espresso/20 text-espresso hover:border-espresso"
                )}
              >
                <input type="radio" name={`variant-${product.id}`} value={v.id} checked={v.id === variantId} onChange={() => setVariantId(v.id)} className="sr-only" />
                {v.label} <span className="opacity-60">· {v.soldOut ? "Sold out" : naira(v.price)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {product.variants.length === 1 && <p className="mt-2 text-[13px] text-clay">{variant.label}</p>}

      <div className="mt-6 flex gap-3">
        <QuantityStepper value={qty} onChange={setQty} />
        <button onClick={handleAdd} disabled={!available} className="btn-primary flex-1">
          <AnimatePresence mode="wait" initial={false}>
            {added ? (
              <motion.span key="ok" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} className="flex items-center gap-2">
                <Check size={15} /> Added
              </motion.span>
            ) : (
              <motion.span key="add" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }}>
                {available ? "Add to bag" : "Sold out"}
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
      {!available && <p className="mt-3 text-[13px] text-clay">This {product.inStock ? "size" : "item"} is currently out of stock. Contact us to be notified when it returns.</p>}
    </div>
  );
}
