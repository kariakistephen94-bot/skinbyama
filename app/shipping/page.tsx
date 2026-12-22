import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { brand } from "@/lib/catalog";
import { loadCatalog } from "@/lib/supabase/catalog";
import { naira } from "@/lib/format";

export const metadata: Metadata = { title: "Delivery & returns", description: "Delivery times and costs across Lagos and Nigeria, and how returns work at Skin by Ama." };

export default async function ShippingPage() {
  await loadCatalog();
  return (
    <>
      <PageHero eyebrow="Delivery & returns" title={<>From our hands <em className="text-cocoa">to yours.</em></>} />
      <section className="container-x grid grid-cols-1 gap-16 py-20 lg:grid-cols-2">
        <div>
          <h2 className="display text-[40px]">Delivery</h2>
          <table className="mt-8 w-full text-left text-[15px]">
            <thead className="text-[11px] tracking-[0.2em] text-clay uppercase"><tr><th className="pb-3 font-medium">Zone</th><th className="pb-3 font-medium">Timing</th><th className="pb-3 font-medium">Fee</th></tr></thead>
            <tbody className="divide-y divide-espresso/10 border-t border-espresso/10">
              {Object.values(brand.shipping).map((z) => (
                <tr key={z.label}><td className="py-4">{z.label}</td><td className="py-4">{z.eta}</td><td className="py-4">{naira(z.fee)}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="mt-6 text-[15px] text-ink/75">Free delivery on all orders over {naira(brand.freeShippingThreshold)}. Orders are dispatched on working days; you&apos;ll be contacted before delivery.</p>
        </div>
        <div>
          <h2 className="display text-[40px]">Returns</h2>
          <div className="mt-8 space-y-4 text-[15px] leading-relaxed text-ink/75">
            <p>Unopened, unused items in their original packaging can be returned within 7 days of delivery for a refund or exchange.</p>
            <p>For hygiene reasons, opened products can&apos;t be returned unless they arrived damaged or incorrect. If that happens, send us a photo within 48 hours and we&apos;ll make it right.</p>
            <p>To start a return, contact us with your order reference.</p>
          </div>
        </div>
      </section>
    </>
  );
}
