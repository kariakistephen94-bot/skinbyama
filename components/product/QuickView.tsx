"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useUI } from "@/lib/ui";
import { getCategory, getProduct } from "@/lib/commerce";
import { ProductImage } from "./ProductCard";
import { PurchaseControls } from "./PurchaseControls";

export function QuickView() {
  const { quickView, setQuickView } = useUI();
  const product = quickView ? getProduct(quickView) : undefined;
  const cat = product && getCategory(product.category);
  useEffect(() => {
    if (!quickView) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setQuickView(null);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [quickView, setQuickView]);

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-[75] grid place-items-end sm:place-items-center sm:p-6" role="dialog" aria-modal="true" aria-label={`Quick view: ${product.name}`}>
          <motion.div className="absolute inset-0 bg-night/75 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setQuickView(null)} />
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative grid grid-cols-1 max-h-[92dvh] w-full max-w-[920px] overflow-y-auto border border-gold/20 bg-cream sm:grid-cols-2"
          >
            <button onClick={() => setQuickView(null)} aria-label="Close" className="absolute right-3 top-3 z-10 bg-night/70 p-2 backdrop-blur">
              <X size={20} strokeWidth={1.3} />
            </button>
            <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-[520px]" style={{ background: cat?.tone }}>
              <div className="absolute inset-[6%]"><ProductImage product={product} /></div>
            </div>
            <div className="flex flex-col p-6 sm:p-10">
              <p className="eyebrow">{cat?.name}</p>
              <h2 className="display mt-3 text-[38px]">{product.name}</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-ink/75">{product.summary}</p>
              <div className="mt-6">
                <PurchaseControls product={product} compact onAdded={() => setQuickView(null)} />
              </div>
              <Link href={`/product/${product.slug}`} onClick={() => setQuickView(null)} className="link-underline mt-6 w-fit text-[12px] tracking-[0.18em] text-espresso uppercase">
                View full details
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
