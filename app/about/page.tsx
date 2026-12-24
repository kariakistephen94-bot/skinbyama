import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { getBrands } from "@/lib/commerce";
import { loadCatalog } from "@/lib/supabase/catalog";

export const metadata: Metadata = { title: "About the shop", description: "Skin by Ama is a Lagos shop selling body care, perfume and supplements from different brands, with delivery across Nigeria." };

export default async function AboutPage() {
  await loadCatalog();
  const hasBrands = getBrands().length > 1;
  const points = [
    { t: "Many brands, one order", c: "We don't make the products. We choose what to stock, so you can buy from different brands and pay for delivery once." },
    { t: "Packed by us in Lagos", c: "Your order is packed and sent by our own team, wherever you are in Nigeria." },
    { t: "Straight answers", c: "Ask us about a size, an ingredient or a scent before you buy. If we don't know, we'll say so and check." },
  ];
  return (
    <>
      <PageHero title="Skin by Ama is a body care shop in Lagos" intro="We sell lotions, creams, soaps, perfumes, deodorants, body sprays and supplements made by different brands." />
      <div className="container-x py-10">
        <ul className="grid gap-8 border-t border-espresso/15 pt-8 md:grid-cols-3">
          {points.map((p) => (
            <li key={p.t}>
              <h2 className="text-[18px] font-bold tracking-tight text-espresso">{p.t}</h2>
              <p className="mt-2 text-[15px] leading-relaxed">{p.c}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/shop" className="btn-primary">Shop all products</Link>
          {hasBrands ? <Link href="/brands" className="btn-ghost">See our brands</Link> : <Link href="/contact" className="btn-ghost">Contact us</Link>}
        </div>
      </div>
    </>
  );
}
