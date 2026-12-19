import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { brand } from "@/lib/catalog";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact", description: "Get in touch with Skin by Ama." };

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title={<>We&apos;d love to <em className="text-cocoa">hear from you.</em></>} intro="Questions about a product, an order or which lotion to choose? Send us a note — a real person will reply." />
      <section className="container-x grid gap-16 py-20 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-8 text-[15px]">
          <div><p className="eyebrow mb-2">Email</p><a href={`mailto:${brand.email}`} className="link-underline text-espresso">{brand.email}</a></div>
          {brand.phone && <div><p className="eyebrow mb-2">Phone</p><a href={`tel:${brand.phone}`} className="link-underline">{brand.phone}</a></div>}
          {brand.whatsapp && <div><p className="eyebrow mb-2">WhatsApp</p><a href={`https://wa.me/${brand.whatsapp}`} className="link-underline">Chat with us</a></div>}
          <div><p className="eyebrow mb-2">Instagram</p><a href={`https://instagram.com/${brand.instagram}`} target="_blank" rel="noreferrer" className="link-underline">@{brand.instagram}</a></div>
          <div><p className="eyebrow mb-2">Based in</p><p>{brand.city}</p></div>
          <p className="text-clay">Looking for delivery times? See <Link href="/shipping" className="underline underline-offset-4">delivery & returns</Link> or the <Link href="/faq" className="underline underline-offset-4">FAQ</Link>.</p>
        </div>
        <Suspense><ContactForm /></Suspense>
      </section>
    </>
  );
}
