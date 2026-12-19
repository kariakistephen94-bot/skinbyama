import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { brand } from "@/lib/catalog";
import { naira } from "@/lib/format";

export const metadata: Metadata = { title: "FAQ", description: "Answers to common questions about ordering, delivery, payment and products." };

const faqs = [
  { q: "How long does delivery take?", a: `Within Lagos, orders arrive in ${brand.shipping.lagos.eta}. Outside Lagos, allow ${brand.shipping.outside.eta}.` },
  { q: "How much is delivery?", a: `Delivery is ${naira(brand.shipping.lagos.fee)} within Lagos and ${naira(brand.shipping.outside.fee)} elsewhere in Nigeria. Orders over ${naira(brand.freeShippingThreshold)} ship free.` },
  { q: "How can I pay?", a: "Online payments are processed securely by Paystack — card, bank transfer or USSD. We never see or store your card details." },
  { q: "Where can I find the ingredients?", a: "The full ingredient list is printed on each product's packaging. If you have allergies or sensitivities, contact us before ordering and we'll share it with you." },
  { q: "Are your supplements safe for me?", a: "Please read the label carefully and follow the recommended serving. If you're pregnant, nursing, taking medication or have a medical condition, speak with a healthcare professional first." },
  { q: "Can I return an item?", a: "Unopened, unused items can be returned within 7 days of delivery. For hygiene reasons we can't accept opened products unless they arrived damaged or incorrect." },
  { q: "My order arrived damaged — what now?", a: "We're sorry! Send us a photo within 48 hours of delivery and we'll arrange a replacement or refund." },
];

export default function FAQPage() {
  const jsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero eyebrow="Help" title={<>Questions, <em className="text-cocoa">answered.</em></>} />
      <section className="container-x grid gap-12 py-20 lg:grid-cols-[1fr_2fr]">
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
