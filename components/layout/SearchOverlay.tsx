"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, X } from "lucide-react";
import { useUI } from "@/lib/ui";
import { getByTag, getCategories, getCategory, searchProducts, fromPrice } from "@/lib/commerce";
import { naira } from "@/lib/format";
import { ProductThumb } from "@/components/product/ProductCard";

export function SearchOverlay() {
  const { searchOpen, setSearch } = useUI();
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const results = useMemo(() => searchProducts(q).slice(0, 6), [q]);
  const popular = getByTag("bestseller", 4);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
      if (e.key === "Escape") setSearch(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearch]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => input.current?.focus(), 60);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      setQ("");
    }
  }, [searchOpen]);

  const list = q ? results : popular;

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          className="fixed inset-0 z-[70]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Search"
        >
          <div className="absolute inset-0 bg-black/50" onClick={() => setSearch(false)} />
          <motion.div
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[100dvh] overflow-y-auto bg-bone"
          >
            <div className="container-x py-6 sm:py-10">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!q.trim()) return;
                  setSearch(false);
                  router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
                }}
                className="flex items-center gap-4 border-b border-espresso/25 pb-4"
              >
                <Search size={22} strokeWidth={1.3} className="text-clay" />
                <input
                  ref={input}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search products or brands"
                  className="w-full bg-transparent text-[20px] font-semibold text-espresso outline-none focus-visible:outline-none placeholder:font-normal placeholder:text-clay sm:text-[24px]"
                  aria-label="Search products"
                />
                <button type="button" onClick={() => setSearch(false)} aria-label="Close search" className="p-2">
                  <X size={24} strokeWidth={1.3} />
                </button>
              </form>

              <div className="mt-6 flex flex-wrap gap-2">
                {getCategories().map((c) => (
                  <Link
                    key={c.slug}
                    href={`/shop/${c.slug}`}
                    onClick={() => setSearch(false)}
                    className="rounded-full border border-espresso/20 px-4 py-2 text-[14px] text-espresso transition-colors hover:bg-espresso hover:text-night"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>

              <p className="eyebrow mb-5 mt-10">
                {q ? (results.length ? `${results.length} result${results.length > 1 ? "s" : ""}` : "No matches") : "Bestsellers"}
              </p>
              {q && !results.length && (
                <p className="max-w-md text-[15px] text-clay">
                  We couldn&apos;t find “{q}”. Try a category above, or a word like “lotion”, “mist” or “perfume”.
                </p>
              )}
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {list.map((p) => (
                  <li key={p.id}>
                    <Link href={`/product/${p.slug}`} onClick={() => setSearch(false)} className="group block">
                      <div className="relative grid aspect-square rounded-lg place-items-center overflow-hidden" style={{ background: getCategory(p.category)?.tone }}>
                        <ProductThumb product={p} sizes="25vw" className="h-[88%] w-auto transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:scale-105" />
                      </div>
                      {p.brand && <p className="mt-3 text-[13px] font-bold text-espresso">{p.brand}</p>}
                      <p className={p.brand ? "text-[14px] text-espresso" : "mt-3 text-[14px] text-espresso"}>{p.name}</p>
                      <p className="text-[13px] text-clay">{naira(fromPrice(p))}</p>
                    </Link>
                  </li>
                ))}
              </ul>
              {q && results.length > 0 && (
                <Link
                  href={`/shop?q=${encodeURIComponent(q)}`}
                  onClick={() => setSearch(false)}
                  className="btn-ghost mt-8"
                >
                  See all results <ArrowRight size={14} />
                </Link>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
