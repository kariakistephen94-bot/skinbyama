import Link from "next/link";
import { Logo } from "./Logo";
import { getBrands, getCategories } from "@/lib/commerce";
import { brand } from "@/lib/catalog";
import { Newsletter } from "./Newsletter";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-espresso/15 bg-cream text-ink">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-10 py-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:py-16">
        <div className="col-span-2 max-w-sm lg:col-span-1">
          <p className="text-[20px] font-bold tracking-tight text-espresso">Get restock and offer emails</p>
          <p className="mt-2 text-[14px] leading-relaxed">New products, restocks and offers. Unsubscribe whenever you like.</p>
          <Newsletter />
        </div>
        <FooterCol title="Shop">
          {getBrands().length > 1 && <Link href="/brands" className="w-fit hover:underline">Brands</Link>}
          {getCategories().map((c) => (
            <Link key={c.slug} href={`/shop/${c.slug}`} className="w-fit hover:underline">{c.name}</Link>
          ))}
        </FooterCol>
        <FooterCol title="Help">
          <Link href="/shipping" className="w-fit hover:underline">Delivery and returns</Link>
          <Link href="/faq" className="w-fit hover:underline">FAQ</Link>
          <Link href="/contact" className="w-fit hover:underline">Contact us</Link>
        </FooterCol>
        <FooterCol title="Skin by Ama">
          <Link href="/about" className="w-fit hover:underline">About the shop</Link>
          <a href={`https://instagram.com/${brand.instagram}`} target="_blank" rel="noreferrer" className="w-fit hover:underline">Instagram</a>
          <a href={`mailto:${brand.email}`} className="w-fit break-all hover:underline">{brand.email}</a>
          <span className="text-clay">{brand.city}</span>
        </FooterCol>
      </div>
      <div className="border-t border-espresso/10">
        <div className="container-x flex flex-col gap-4 py-6 text-[13px] text-clay sm:flex-row sm:items-center sm:gap-6">
          <Logo className="w-[84px]" />
          <p>© {new Date().getFullYear()} Skin by Ama. Brand names and trademarks belong to their owners.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="mb-4 text-[14px] font-bold text-espresso">{title}</p>
      <div className="flex flex-col gap-3 text-[14px]">{children}</div>
    </div>
  );
}
