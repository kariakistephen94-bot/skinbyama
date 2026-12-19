import Link from "next/link";
import { Logo } from "./Logo";
import { getCategories } from "@/lib/commerce";
import { brand } from "@/lib/catalog";
import { Newsletter } from "./Newsletter";

export function Footer() {
  return (
    <footer className="relative mt-32 border-t border-gold/20 bg-night text-espresso">
      <div className="container-x grid grid-cols-1 gap-14 py-20 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="max-w-sm">
          <p className="display text-[40px] !text-espresso">Letters from Ama.</p>
          <p className="mt-3 text-[14px] leading-relaxed text-espresso/70">
            New arrivals, restocks and the occasional note from the house. Only when there&apos;s something worth saying. Leave whenever you like.
          </p>
          <Newsletter />
        </div>
        <FooterCol title="Shop">
          {getCategories().map((c) => (
            <Link key={c.slug} href={`/shop/${c.slug}`} className="link-underline w-fit">{c.name}</Link>
          ))}
        </FooterCol>
        <FooterCol title="Help">
          <Link href="/faq" className="link-underline w-fit">FAQ</Link>
          <Link href="/shipping" className="link-underline w-fit">Delivery & returns</Link>
          <Link href="/contact" className="link-underline w-fit">Contact us</Link>
          <Link href="/checkout" className="link-underline w-fit">Checkout</Link>
        </FooterCol>
        <FooterCol title="Skin by Ama">
          <Link href="/about" className="link-underline w-fit">Our story</Link>
          <a href={`https://instagram.com/${brand.instagram}`} target="_blank" rel="noreferrer" className="link-underline w-fit">Instagram</a>
          <a href={`mailto:${brand.email}`} className="link-underline w-fit">{brand.email}</a>
          <span className="text-espresso/60">{brand.city}</span>
        </FooterCol>
      </div>
      <div className="container-x overflow-hidden">
        <Logo tone="light" className="mx-auto w-full max-w-[880px] opacity-70" />
      </div>
      <div className="container-x flex flex-col gap-2 border-t border-espresso/10 py-6 text-[12px] text-espresso/50 sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} Skin by Ama. All rights reserved.</p>
        <p>Prices in Nigerian Naira (₦).</p>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-5 text-[11px] font-medium tracking-[0.28em] text-sand uppercase">{title}</p>
      <div className="flex flex-col gap-3 text-[14px] text-espresso/85">{children}</div>
    </div>
  );
}
