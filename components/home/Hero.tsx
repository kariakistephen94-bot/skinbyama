import Link from "next/link";
import { getBrands, getCategories, getProducts } from "@/lib/commerce";
import { ProductThumb } from "@/components/product/ProductCard";
import type { Product } from "@/lib/types";

/** One product from each category, in stock first, so the shelf shows the range. */
function shelf(limit: number) {
  const all = [...getProducts()].sort((a, b) => Number(b.inStock) - Number(a.inStock) || Number(Boolean(b.images)) - Number(Boolean(a.images)));
  const picks = getCategories().map((c) => all.find((p) => p.category === c.slug)).filter(Boolean) as Product[];
  return picks.slice(0, limit);
}

export function Hero() {
  const items = shelf(6);
  const brands = getBrands();
  return (
    <section className="container-x pt-4 lg:pt-6">
      <div className="grid grid-cols-1 overflow-hidden rounded-xl bg-promo text-promo-ink lg:grid-cols-[1fr_1.15fr]">
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
          <h1 className="text-[clamp(2.1rem,4.6vw,3.9rem)] font-extrabold leading-[1.04] tracking-[-0.035em] text-balance">
            Body care, perfume and supplements in one shop
          </h1>
          <p className="mt-4 max-w-md text-[16px] leading-relaxed">
            {brands.length > 1 ? `Shop ${brands.length} brands` : "Shop different brands"} in one order. We pack it in Lagos and deliver across Nigeria.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/shop" className="btn bg-promo-ink text-white hover:bg-black">Shop all products</Link>
            {brands.length > 1 ? (
              <Link href="/brands" className="btn border border-promo-ink/40 hover:border-promo-ink">Shop by brand</Link>
            ) : (
              <Link href="/shop?tag=bestseller" className="btn border border-promo-ink/40 hover:border-promo-ink">See bestsellers</Link>
            )}
          </div>
        </div>
        <ul className="grid grid-cols-3 gap-2 p-2 pt-0 sm:gap-3 sm:p-3 sm:pt-0 lg:grid-rows-2 lg:pl-0 lg:pt-3">
          {items.map((p) => (
            <li key={p.id}>
              <Link href={`/product/${p.slug}`} aria-label={p.name} className="relative grid aspect-square h-full w-full place-items-center overflow-hidden rounded-lg bg-white/85 lg:aspect-auto lg:min-h-[210px] transition-colors hover:bg-white">
                <ProductThumb product={p} sizes="(min-width: 1024px) 18vw, 33vw" className="absolute inset-0 m-auto h-[88%] w-auto" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
