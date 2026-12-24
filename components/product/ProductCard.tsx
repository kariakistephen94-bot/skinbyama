"use client";

import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/types";
import { fromPrice } from "@/lib/commerce";
import { useCart } from "@/lib/cart";
import { useUI } from "@/lib/ui";
import { cn, naira } from "@/lib/format";
import { PackShot } from "./PackShot";

export function ProductImage({ product, angle = "front", src, className, sizes }: { product: Product; angle?: "front" | "detail" | "side"; /** A specific photo, instead of the one for the angle. */ src?: string; className?: string; sizes?: string }) {
  const idx = angle === "front" ? 0 : angle === "detail" ? 1 : 2;
  // With real photography, never mix in the illustrated pack.
  const photo = src ?? product.images?.[idx] ?? product.images?.[0];
  if (photo) return <Image src={photo} alt={product.name} fill sizes={sizes ?? "(min-width: 1024px) 25vw, 50vw"} className={cn("object-cover", className)} />;
  return <PackShot form={product.form} color={product.color} accent={product.accent} brand={product.brand} label={product.name} angle={angle} className={cn("h-full w-full", className)} />;
}

/** Small product picture for the bag, checkout and search: the cover photo, or the illustrated pack. The parent must be `relative`. */
export function ProductThumb({ product, className, sizes = "100px" }: { product: Product; className?: string; sizes?: string }) {
  if (product.images?.[0]) return <ProductImage product={product} sizes={sizes} />;
  return <PackShot form={product.form} color={product.color} accent={product.accent} brand={product.brand} label={product.name} className={className} />;
}

export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const add = useCart((s) => s.add);
  const setQuickView = useUI((s) => s.setQuickView);
  const badge = !product.inStock ? "Sold out" : product.tags.includes("new") ? "New" : product.tags.includes("bestseller") ? "Bestseller" : null;
  const multi = product.variants.length > 1;

  return (
    <article className={cn("flex h-full flex-col", className)}>
      <Link href={`/product/${product.slug}`} className="group flex flex-1 flex-col">
        <div className="relative aspect-square overflow-hidden rounded-lg bg-linen">
          <div className={cn("absolute", product.images?.length ? "inset-0" : "inset-[6%]", !product.inStock && "opacity-50")}>
            <ProductImage product={product} />
          </div>
          {badge && <span className={cn("absolute left-2 top-2 rounded px-2 py-0.5 text-[12px] font-semibold", product.inStock ? "bg-promo text-promo-ink" : "bg-espresso text-night")}>{badge}</span>}
        </div>
        {product.brand && <p className="mt-3 text-[13px] font-bold text-espresso">{product.brand}</p>}
        <h3 className={cn("text-[14px] leading-snug text-ink group-hover:underline", product.brand ? "mt-0.5" : "mt-3")}>{product.name}</h3>
        <p className="mt-1 text-[13px] text-clay">{multi ? `${product.variants.length} sizes` : product.variants[0]?.label}</p>
        <p className="mt-auto pt-2 text-[16px] font-bold text-espresso">
          {multi && <span className="text-[13px] font-normal text-clay">From </span>}
          {naira(fromPrice(product))}
        </p>
      </Link>
      <button
        disabled={!product.inStock}
        onClick={() => (multi ? setQuickView(product.slug) : add(product.id, product.variants[0].id))}
        aria-label={!product.inStock ? `${product.name} is sold out` : multi ? `Choose a size of ${product.name}` : `Add ${product.name} to bag`}
        className="mt-3 h-10 rounded-md border border-espresso/30 text-[14px] font-semibold text-espresso transition-colors hover:border-espresso hover:bg-espresso hover:text-night disabled:pointer-events-none disabled:opacity-50"
      >
        {!product.inStock ? "Sold out" : multi ? "Choose size" : "Add to bag"}
      </button>
    </article>
  );
}
