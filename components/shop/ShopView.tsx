"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import type { Category, CategorySlug } from "@/lib/types";
import { fromPrice, getCategories, getProducts, searchProducts, sortProducts, type SortKey } from "@/lib/commerce";
import { cn } from "@/lib/format";
import { ProductCard } from "@/components/product/ProductCard";

const sorts: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "newest", label: "Newest" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "name", label: "A – Z" },
];

const priceBands = [
  { key: "u10", label: "Under ₦10,000", test: (n: number) => n < 10000 },
  { key: "10-25", label: "₦10,000 – ₦25,000", test: (n: number) => n >= 10000 && n <= 25000 },
  { key: "o25", label: "Over ₦25,000", test: (n: number) => n > 25000 },
];

export function ShopView({ category }: { category?: Category }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const q = params.get("q") ?? "";
  const tag = params.get("tag") as "bestseller" | "new" | null;
  const sort = (params.get("sort") as SortKey) ?? "featured";
  const price = params.get("price");
  const inStock = params.get("stock") === "1";
  const cats = (params.get("cat")?.split(",").filter(Boolean) ?? []) as CategorySlug[];

  function update(next: Record<string, string | null>) {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v === null || v === "") sp.delete(k);
      else sp.set(k, v);
    }
    startTransition(() => router.replace(`${pathname}${sp.toString() ? `?${sp}` : ""}`, { scroll: false }));
  }

  const list = useMemo(() => {
    let l = q ? searchProducts(q) : getProducts();
    if (category) l = l.filter((p) => p.category === category.slug);
    else if (cats.length) l = l.filter((p) => cats.includes(p.category));
    if (tag) l = l.filter((p) => p.tags.includes(tag));
    if (inStock) l = l.filter((p) => p.inStock);
    const band = priceBands.find((b) => b.key === price);
    if (band) l = l.filter((p) => band.test(fromPrice(p)));
    return q && sort === "featured" ? l : sortProducts(l, sort);
  }, [q, category, cats, tag, inStock, price, sort]);

  const activeCount = (cats.length ? 1 : 0) + (price ? 1 : 0) + (inStock ? 1 : 0) + (tag ? 1 : 0);

  const title = category ? category.name : q ? `“${q}”` : tag === "bestseller" ? "Bestsellers" : tag === "new" ? "New arrivals" : "Shop all";
  const intro = category
    ? category.description
    : q
      ? `Search results across the full Skin by Ama collection.`
      : "Lotions, creams, bars, scent and more. Everything in the house, in one place.";

  const Filters = (
    <div className="space-y-10">
      {!category && (
        <FilterGroup title="Category">
          {getCategories().map((c) => {
            const on = cats.includes(c.slug);
            return (
              <Check
                key={c.slug}
                label={c.name}
                checked={on}
                onChange={() => update({ cat: (on ? cats.filter((x) => x !== c.slug) : [...cats, c.slug]).join(",") || null })}
              />
            );
          })}
        </FilterGroup>
      )}
      <FilterGroup title="Price">
        {priceBands.map((b) => (
          <Check key={b.key} label={b.label} checked={price === b.key} onChange={() => update({ price: price === b.key ? null : b.key })} radio />
        ))}
      </FilterGroup>
      <FilterGroup title="Collection">
        <Check label="Bestsellers" checked={tag === "bestseller"} onChange={() => update({ tag: tag === "bestseller" ? null : "bestseller" })} radio />
        <Check label="New arrivals" checked={tag === "new"} onChange={() => update({ tag: tag === "new" ? null : "new" })} radio />
      </FilterGroup>
      <FilterGroup title="Availability">
        <Check label="In stock only" checked={inStock} onChange={() => update({ stock: inStock ? null : "1" })} />
      </FilterGroup>
      {activeCount > 0 && (
        <button onClick={() => update({ cat: null, price: null, stock: null, tag: null })} className="link-underline text-[12px] tracking-[0.18em] text-espresso uppercase">
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="pb-10">
      <header className="relative overflow-hidden" style={{ background: category?.tone ?? "radial-gradient(120% 90% at 50% 30%, #3a2515 0%, #1a0f07 80%)" }}>
        <div className="container-x pb-14 pt-16 lg:pb-20 lg:pt-24">
          <nav aria-label="Breadcrumb" className="mb-6 text-[12px] tracking-wide text-clay">
            <Link href="/" className="link-underline">Home</Link> <span className="mx-2">/</span>
            {category ? (
              <>
                <Link href="/shop" className="link-underline">Shop</Link> <span className="mx-2">/</span>
                <span className="text-espresso">{category.name}</span>
              </>
            ) : (
              <span className="text-espresso">Shop</span>
            )}
          </nav>
          {category && <p className="eyebrow mb-3">{category.tagline}</p>}
          <h1 className="display text-[clamp(3rem,8vw,7rem)]">{title}</h1>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink/70">{intro}</p>
        </div>
        {/* category chips */}
        <div className="container-x pb-6">
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:px-0">
            <Chip href="/shop" active={!category}>All</Chip>
            {getCategories().map((c) => (
              <Chip key={c.slug} href={`/shop/${c.slug}`} active={category?.slug === c.slug}>
                {c.name}
              </Chip>
            ))}
          </div>
        </div>
      </header>

      <div className="container-x">
        <div className="sticky top-[76px] z-20 -mx-5 flex items-center justify-between border-b border-espresso/10 bg-bone/90 px-5 py-4 backdrop-blur-lg sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
          <button onClick={() => setFiltersOpen(true)} className="flex items-center gap-2 text-[12px] tracking-[0.18em] text-espresso uppercase lg:hidden">
            <SlidersHorizontal size={15} strokeWidth={1.4} /> Filter {activeCount > 0 && `(${activeCount})`}
          </button>
          <p className="hidden text-[13px] text-clay lg:block" aria-live="polite">
            {list.length} {list.length === 1 ? "product" : "products"}
          </p>
          <label className="flex items-center gap-3 text-[12px] tracking-[0.14em] text-clay uppercase">
            <span className="hidden sm:inline">Sort</span>
            <select
              value={sort}
              onChange={(e) => update({ sort: e.target.value === "featured" ? null : e.target.value })}
              className="cursor-pointer bg-transparent text-[16px] tracking-normal text-espresso normal-case outline-none sm:text-[13px] [&>option]:bg-cream"
            >
              {sorts.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-12 pt-10 lg:grid-cols-[220px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-[160px]">{Filters}</div>
          </aside>
          <div>
            {list.length === 0 ? (
              <div className="py-24 text-center">
                <p className="display text-[40px]">Nothing here — yet.</p>
                <p className="mx-auto mt-3 max-w-sm text-[14px] text-clay">Try removing a filter or searching for something else.</p>
                <button onClick={() => router.replace(pathname)} className="btn-ghost mt-8">Reset</button>
              </div>
            ) : (
              <motion.ul layout className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:gap-x-6">
                <AnimatePresence mode="popLayout">
                  {list.map((p, i) => (
                    <motion.li
                      layout
                      key={p.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 8) * 0.04, duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
                      exit={{ opacity: 0, scale: 0.96 }}
                    >
                      <ProductCard product={p} priority={i < 3} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter sheet */}
      <AnimatePresence>
        {filtersOpen && (
          <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
            <motion.div className="absolute inset-0 bg-night/75" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setFiltersOpen(false)} />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto bg-cream px-5 pb-28 pt-6"
            >
              <div className="mb-8 flex items-center justify-between">
                <p className="display text-[30px]">Filter</p>
                <button onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="p-2"><X size={22} strokeWidth={1.3} /></button>
              </div>
              {Filters}
              <div className="fixed inset-x-0 bottom-0 bg-cream p-4 shadow-[0_-1px_0_color-mix(in_srgb,var(--color-espresso)_8%,transparent)]">
                <button onClick={() => setFiltersOpen(false)} className="btn-primary w-full">Show {list.length} products</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      className={cn(
        "shrink-0 border px-4 py-2 text-[12px] tracking-[0.14em] uppercase transition-colors",
        active ? "border-espresso bg-espresso text-night" : "border-espresso/15 bg-cream/60 text-espresso hover:border-espresso"
      )}
    >
      {children}
    </Link>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="eyebrow mb-4">{title}</legend>
      <div className="space-y-3">{children}</div>
    </fieldset>
  );
}

function Check({ label, checked, onChange, radio }: { label: string; checked: boolean; onChange: () => void; radio?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-[14px] text-espresso">
      <input type="checkbox" aria-label={label} checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        className={cn(
          "grid h-[18px] w-[18px] place-items-center border border-espresso/30 transition-colors peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2",
          radio && "rounded-full",
          checked && "border-espresso bg-espresso"
        )}
      >
        {checked && <span className={cn("h-1.5 w-1.5 bg-cream", radio && "rounded-full")} />}
      </span>
      {label}
    </label>
  );
}
