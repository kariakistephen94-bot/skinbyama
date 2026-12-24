import type { Metadata } from "next";
import Link from "next/link";
import { getBrands } from "@/lib/commerce";
import { loadCatalog } from "@/lib/supabase/catalog";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = { title: "Brands", description: "Every brand we stock at Skin by Ama, from A to Z, with delivery across Nigeria." };

export default async function BrandsPage() {
  await loadCatalog();
  const letters = new Map<string, ReturnType<typeof getBrands>>();
  for (const b of getBrands()) {
    const first = b.slug[0]?.toUpperCase() ?? "#";
    const key = /[A-Z]/.test(first) ? first : "0–9";
    letters.set(key, [...(letters.get(key) ?? []), b]);
  }
  return (
    <>
      <PageHero title="Brands we stock" />
      <div className="container-x py-10">
        {letters.size ? (
          <div className="gap-8 sm:columns-2 lg:columns-4">
            {[...letters].map(([letter, list]) => (
              <section key={letter} className="mb-8 break-inside-avoid">
                <h2 className="border-b border-espresso/15 pb-2 text-[18px] font-bold text-espresso">{letter}</h2>
                <ul className="mt-2">
                  {list.map((b) => (
                    <li key={b.slug}>
                      <Link href={`/shop?brand=${b.slug}`} className="flex justify-between gap-4 py-2 text-[15px] text-espresso hover:underline">
                        {b.name} <span className="text-clay">{b.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <div>
            <p className="text-[16px]">We&apos;re still sorting our products by brand. You can see everything in the shop.</p>
            <Link href="/shop" className="btn-primary mt-6">Shop all products</Link>
          </div>
        )}
      </div>
    </>
  );
}
