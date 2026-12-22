import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { brand } from "@/lib/catalog";
import { naira } from "@/lib/format";
import { loadCatalog } from "@/lib/supabase/catalog";

export const metadata: Metadata = { title: "FAQ", description: "Delivery times and costs, payment, returns, ingredients and how to know your Skin by Ama products are genuine." };

const getFaqs = () => [
  { q: "How long does delivery take?", a: `Within Lagos, orders arrive in ${brand.shipping.lagos.eta}. Outside Lagos, allow ${brand.shipping.outside.eta}.` },
  { q: "How much is delivery?", a: `Delivery is ${naira(brand.shipping.lagos.fee)} within Lagos and ${naira(brand.shipping.outside.fee)} elsewhere in Nigeria. Orders over ${naira(brand.freeShippingThreshold)} ship free.` },
  { q: "How can I pay?", a: "By card, bank transfer or USSD. Payments are handled securely by Paystack, so we never see or store your card details." },
  { q: "How do I know my products are genuine?", a: "Everything ordered on this site is packed and sent by us, directly from the house. If you buy Skin by Ama anywhere else and something looks, feels or smells wrong, send us a photo and we will help you check." },
  { q: "Where can I find the ingredients?", a: "The full ingredient list is printed on every pack. If you have allergies or sensitivities, message us before you order and we'll send it to you. With anything new, try a little on a small patch of skin first." },
  { q: "Can I take your supplements?", a: "Read the full label first and keep to the recommended serving. If you're pregnant, nursing, taking medication or have a medical condition, speak to a healthcare professional before you start. Supplements are not a substitute for a varied diet." },
  { q: "Can I return an item?", a: "Yes, if it's unopened and unused, within 7 days of delivery. For hygiene reasons we can't take back opened products, unless they arrived damaged or we sent the wrong thing." },
  { q: "My order arrived damaged. What now?", a: "We're sorry. Send us a photo within 48 hours of delivery and we'll arrange a replacement or a refund, whichever you prefer." },
];

export default async function FAQPage() {
  await loadCatalog();
  const faqs = getFaqs();
  const jsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero eyebrow="Help" title={<>Questions, <em className="text-cocoa">answered.</em></>} />
      <section className="container-x grid grid-cols-1 gap-12 py-20 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="text-[15px] leading-relaxed text-ink/70">Can&apos;t find what you need?</p>
          <Link href="/contact" className="btn-ghost mt-6">Contact us</Link>
        </div>
        <div className="border-t border-espresso/10">
          {faqs.map((f) => (
            <details key={f.q} className="group border-b border-espresso/10">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[18px] text-espresso [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="text-[22px] font-light transition-transform duration-500 group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-ink/75">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
