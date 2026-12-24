"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, Menu, Search, ShoppingBag, X } from "lucide-react";
import { Logo } from "./Logo";
import { getBrands, getBundles, getCategories } from "@/lib/commerce";
import { useCart, useCartSummary } from "@/lib/cart";
import { useUI } from "@/lib/ui";
import { brand } from "@/lib/catalog";
import { cn, naira } from "@/lib/format";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Header() {
  const categories = getCategories();
  const brands = getBrands();
  const hasSets = getBundles().length > 0;
  const pathname = usePathname();
  const [brandsOpen, setBrandsOpen] = useState(false);
  const { count } = useCartSummary();
  const setCartOpen = useCart((s) => s.setOpen);
  const { setSearch, menuOpen, setMenu } = useUI();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const close = () => {
    setMenu(false);
    setBrandsOpen(false);
  };
  useEffect(() => {
    setMenu(false);
    setBrandsOpen(false);
  }, [pathname, setMenu]);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      setBrandsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, setMenu]);

  const searchBox = (className: string) => (
    <button
      onClick={() => {
        setMenu(false);
        setSearch(true);
      }}
      className={cn("h-11 items-center gap-3 rounded-md border border-espresso/25 bg-bone px-4 text-left text-[15px] text-clay transition-colors hover:border-espresso", className)}
    >
      <Search size={18} strokeWidth={1.8} className="shrink-0 text-espresso" /> Search products{brands.length > 1 ? " or brands" : ""}
    </button>
  );
  const navLink = (href: string, label: string) => {
    const on = pathname === href;
    return (
      <Link key={href} href={href} aria-current={on ? "page" : undefined} className={cn("flex h-11 items-center border-b-2 text-[14px] font-medium text-espresso hover:border-espresso", on ? "border-espresso" : "border-transparent")}>
        {label}
      </Link>
    );
  };

  return (
    <>
      <div className="bg-promo text-promo-ink">
        <p className="container-x flex justify-center gap-x-8 py-2 text-center text-[13px] font-medium">
          <span>Free delivery over {naira(brand.freeShippingThreshold)}</span>
          <span className="hidden sm:inline">Lagos: {brand.shipping.lagos.eta}</span>
          <span className="hidden md:inline">Outside Lagos: {brand.shipping.outside.eta}</span>
        </p>
      </div>

      <header className="sticky top-0 z-40 border-b border-espresso/15 bg-bone" onMouseLeave={() => setBrandsOpen(false)}>
        <div className="container-x flex h-[64px] items-center gap-2 lg:h-[76px] lg:gap-10">
          <button className="-ml-2 p-2 text-espresso lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)}>
            <Menu size={24} strokeWidth={1.7} />
          </button>
          <Link href="/" aria-label="Skin by Ama home" className="shrink-0">
            <Logo className="w-[92px] lg:w-[116px]" />
          </Link>
          {searchBox("hidden flex-1 lg:flex")}
          <div className="ml-auto flex items-center gap-1 text-espresso lg:ml-0">
            <Link href="/contact" className="mr-3 hidden text-[14px] font-medium hover:underline lg:inline">Help</Link>
            <ThemeToggle className="p-2" />
            <button onClick={() => setCartOpen(true)} aria-label={`Open bag, ${mounted ? count : 0} items`} className="relative p-2 hover:opacity-70">
              <ShoppingBag size={23} strokeWidth={1.7} />
              {mounted && count > 0 && (
                <span className="absolute right-0 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-promo px-1 text-[11px] font-bold text-promo-ink">{count}</span>
              )}
            </button>
          </div>
        </div>
        <div className="container-x pb-3 lg:hidden">{searchBox("flex w-full")}</div>

        <nav aria-label="Primary" className="container-x hidden gap-7 lg:flex">
          {brands.length > 1 && (
            <button
              onMouseEnter={() => setBrandsOpen(true)}
              onClick={() => setBrandsOpen((o) => !o)}
              aria-expanded={brandsOpen}
              className={cn("flex h-11 items-center gap-1 border-b-2 text-[14px] font-medium text-espresso", brandsOpen ? "border-espresso" : "border-transparent")}
            >
              Brands <ChevronDown size={15} />
            </button>
          )}
          {navLink("/shop", "Shop all")}
          {categories.map((c) => navLink(`/shop/${c.slug}`, c.name))}
          {hasSets && navLink("/#bundles", "Sets")}
        </nav>
        {brandsOpen && (
          <div className="absolute inset-x-0 top-full hidden border-y border-espresso/15 bg-bone shadow-[0_24px_40px_-24px_var(--shadow-deep)] lg:block">
            <div className="container-x py-7">
              <ul className="columns-4 gap-8 xl:columns-5">
                {brands.slice(0, 40).map((b) => (
                  <li key={b.slug}>
                    <Link href={`/shop?brand=${b.slug}`} onClick={close} className="block py-1.5 text-[15px] text-espresso hover:underline">{b.name}</Link>
                  </li>
                ))}
              </ul>
              <Link href="/brands" onClick={close} className="mt-5 inline-block text-[14px] font-semibold text-espresso underline underline-offset-4">All brands, A to Z</Link>
            </div>
          </div>
        )}
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-bone lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex h-[64px] shrink-0 items-center justify-between border-b border-espresso/15 px-5">
            <Logo className="w-[92px]" />
            <button onClick={() => setMenu(false)} aria-label="Close menu" className="-mr-2 p-2 text-espresso">
              <X size={25} strokeWidth={1.7} />
            </button>
          </div>
          <nav aria-label="Menu" className="flex-1 overflow-y-auto px-5 pb-10 text-espresso" onClick={(e) => (e.target as HTMLElement).closest("a") && close()}>
            <ul className="divide-y divide-espresso/10">
              {[
                ...(brands.length > 1 ? [{ href: "/brands", label: "Brands" }] : []),
                { href: "/shop", label: "Shop all" },
                ...categories.map((c) => ({ href: `/shop/${c.slug}`, label: c.name })),
                ...(hasSets ? [{ href: "/#bundles", label: "Sets" }] : []),
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="flex items-center justify-between py-3.5 text-[17px] font-semibold">
                    {l.label} <ChevronRight size={18} className="text-clay" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 grid gap-4 text-[15px] text-ink">
              <Link href="/shop?tag=new">New in</Link>
              <Link href="/shipping">Delivery and returns</Link>
              <Link href="/faq">FAQ</Link>
              <Link href="/contact">Contact us</Link>
              <Link href="/about">About us</Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
