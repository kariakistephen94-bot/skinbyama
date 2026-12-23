"use client";

import Link from "next/link";
import Image from "next/image";
import { Plus, Eye } from "lucide-react";
import type { Product } from "@/lib/types";
import { fromPrice, getCategory } from "@/lib/commerce";
import { useCart } from "@/lib/cart";
import { useUI } from "@/lib/ui";
import { cn, naira } from "@/lib/format";
import { PackShot } from "./PackShot";

export function ProductImage({ product, angle = "front", src, className, sizes }: { product: Product; angle?: "front" | "detail" | "side"; /** A specific photo, instead of the one for the angle. */ src?: string; className?: string; sizes?: string }) {
  const idx = angle === "front" ? 0 : angle === "detail" ? 1 : 2;
  // With real photography, never mix in the illustrated pack.
  const photo = src ?? product.images?.[idx] ?? product.images?.[0];
  if (photo) return <Image src={photo} alt={product.name} fill sizes={sizes ?? "(min-width: 1024px) 25vw, 50vw"} className={cn("object-cover", className)} />;
  return <PackShot form={product.form} color={product.color} accent={product.accent} label={product.name} angle={angle} className={cn("h-full w-full", className)} />;
}

/** Small product picture for the bag, checkout and search: the cover photo, or the illustrated pack. The parent must be `relative`. */
export function ProductThumb({ product, className, sizes = "100px" }: { product: Product; className?: string; sizes?: string }) {
  if (product.images?.[0]) return <ProductImage product={product} sizes={sizes} />;
  return <PackShot form={product.form} color={product.color} accent={product.accent} label={product.name} className={className} />;
}

export function ProductCard({ product, priority = false, className }: { product: Product; priority?: boolean; className?: string }) {
  const add = useCart((s) => s.add);
  const setQuickView = useUI((s) => s.setQuickView);
  const cat = getCategory(product.category);
  const badge = !product.inStock ? "Sold out" : product.tags.includes("new") ? "New" : product.tags.includes("bestseller") ? "Bestseller" : null;
  const multi = product.variants.length > 1;
  const onAdd = () => (multi ? setQuickView(product.slug) : add(product.id, product.variants[0].id));

  return (
    <article className={cn("group relative", className)} data-priority={priority || undefined}>
      <div
        className="relative aspect-[4/5] overflow-hidden transition-[transform,box-shadow] duration-700 ease-[var(--ease-luxe)] group-hover:-translate-y-1 group-hover:shadow-[0_40px_60px_-30px_var(--shadow-deep)]"
        style={{ background: cat?.tone }}
      >
        <Link href={`/product/${product.slug}`} aria-label={product.name} className="absolute inset-0">
          <div className="absolute inset-[6%] transition-all duration-700 ease-[var(--ease-luxe)] group-hover:scale-[1.04] group-hover:opacity-0">
            <ProductImage product={product} />
          </div>
          <div className="absolute inset-0 scale-105 opacity-0 transition-all duration-700 ease-[var(--ease-luxe)] group-hover:scale-100 group-hover:opacity-100">
            <ProductImage product={product} angle="detail" />
          </div>
        </Link>
        {badge && (
          <span className="pointer-events-none absolute left-3 top-3 bg-bone/90 px-2.5 py-1 text-[10px] font-medium tracking-[0.2em] text-espresso uppercase">
            {badge}
          </span>
        )}
        {/* Desktop: CTA bar revealed on hover/focus */}
        <div className="absolute inset-x-3 bottom-3 hidden translate-y-3 gap-2 opacity-0 transition-all duration-500 ease-[var(--ease-luxe)] group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 lg:flex">
          <button
            disabled={!product.inStock}
            onClick={onAdd}
            className="flex h-11 flex-1 items-center justify-center gap-2 bg-espresso text-[11px] font-medium tracking-[0.18em] text-night uppercase transition-colors hover:bg-ink disabled:bg-clay/60"
          >
            {product.inStock ? (
              <>
                <Plus size={14} /> {multi ? "Choose size" : "Add to bag"}
              </>
            ) : (
              "Sold out"
            )}
          </button>
          <button
            onClick={() => setQuickView(product.slug)}
            aria-label={`Quick view ${product.name}`}
            className="grid h-11 w-11 place-items-center bg-night/70 text-espresso backdrop-blur transition-colors hover:bg-espresso hover:text-night"
          >
            <Eye size={16} strokeWidth={1.5} />
          </button>
        </div>
        {/* Touch: compact add button */}
        {product.inStock && (
          <button
            onClick={onAdd}
            aria-label={multi ? `Choose size for ${product.name}` : `Add ${product.name} to bag`}
            className="absolute bottom-2.5 right-2.5 grid h-10 w-10 place-items-center rounded-full bg-espresso text-night shadow-lg active:scale-95 lg:hidden"
          >
            <Plus size={16} />
          </button>
        )}
      </div>
      <div className="mt-4">
        <p className="text-[10.5px] tracking-[0.22em] text-clay uppercase">{cat?.name}</p>
        <div className="mt-1 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <h3 className="text-[15px] leading-snug text-espresso">
            <Link href={`/product/${product.slug}`} className="link-underline">{product.name}</Link>
          </h3>
          <p className="shrink-0 text-[14px] text-espresso">
            {multi && <span className="text-[11px] text-clay">from </span>}
            {naira(fromPrice(product))}
          </p>
        </div>
      </div>
    </article>
  );
}
