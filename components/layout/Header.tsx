"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, ShoppingBag, X, ArrowRight } from "lucide-react";
import { Logo } from "./Logo";
import { getCategories, getByCategory } from "@/lib/commerce";
import { useCart, useCartSummary } from "@/lib/cart";
import { useUI } from "@/lib/ui";
import { brand } from "@/lib/catalog";
import { cn, naira } from "@/lib/format";
import { PackShot } from "@/components/product/PackShot";
import type { CategorySlug } from "@/lib/types";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Header() {
  const categories = getCategories();
  const pathname = usePathname();
  const overHero = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [onDark, setOnDark] = useState(overHero);
  const [mega, setMega] = useState(false);
  const [hovered, setHovered] = useState<CategorySlug>(categories[0]?.slug ?? "lotions");
  const { count } = useCartSummary();
  const setCartOpen = useCart((s) => s.setOpen);
  const { setSearch, menuOpen, setMenu } = useUI();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const hero = document.getElementById("hero");
      setOnDark(!!hero && hero.getBoundingClientRect().bottom > 80);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    setMenu(false);
    setMega(false);
  }, [pathname, setMenu]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  const dark = overHero && onDark && !mega;
  const solid = !dark && (!overHero || scrolled || mega);
  const featured = getByCategory(hovered)[0];

  return (
    <>
      <div className="relative z-50 border-b border-gold/15 bg-night text-clay">
        <div className="overflow-hidden whitespace-nowrap py-2 text-[11px] uppercase tracking-[0.22em]">
          <div className="flex w-max animate-marquee gap-16 motion-reduce:animate-none">
            {Array.from({ length: 2 }).map((_, k) => (
              <div key={k} className="flex gap-16" aria-hidden={k === 1}>
                <span>Lagos delivery · {brand.shipping.lagos.eta}</span>
                <span>Outside Lagos · {brand.shipping.outside.eta}</span>
                <span>Free delivery on orders over {naira(brand.freeShippingThreshold)}</span>
                <span>Shop direct from the house</span>
                <span>Lagos delivery · {brand.shipping.lagos.eta}</span>
                <span>Outside Lagos · {brand.shipping.outside.eta}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <header
        onMouseLeave={() => setMega(false)}
        className={cn(
          "sticky top-0 z-40 transition-[background-color,box-shadow,color] duration-700 ease-[var(--ease-luxe)]",
          solid ? "bg-bone/85 shadow-[0_1px_0_rgba(195,154,91,0.14)] backdrop-blur-xl" : "bg-transparent",
          overHero && "-mb-[76px]",
          // Over the (always dark) hero, use the dark palette so text and logo stay light.
          dark && "stay-dark"
        )}
      >
        <div className="container-x grid h-[76px] grid-cols-[1fr_auto_1fr] items-center">
          <nav aria-label="Primary" className="hidden items-center gap-8 text-[13px] tracking-[0.12em] text-espresso uppercase lg:flex">
            <button
              onMouseEnter={() => setMega(true)}
              onFocus={() => setMega(true)}
              onClick={() => setMega((m) => !m)}
              aria-expanded={mega}
              className="link-underline py-1 uppercase"
            >
              Shop
            </button>
            <Link href="/shop?sort=newest" className="link-underline py-1">New</Link>
            <Link href="/shop/perfumes" className="link-underline py-1">Fragrance</Link>
            <Link href="/about" className="link-underline py-1">Our Story</Link>
          </nav>
          <button className="-ml-2 p-2 text-espresso lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)}>
            <Menu size={22} strokeWidth={1.4} />
          </button>

          <Link href="/" aria-label="Skin by Ama — home" className="justify-self-center">
            <Logo className="w-[118px] sm:w-[132px]" />
          </Link>

          <div className="flex items-center justify-end gap-1 text-espresso sm:gap-3">
            <Link href="/contact" className="link-underline mr-4 hidden py-1 text-[13px] uppercase tracking-[0.12em] lg:inline">
              Contact
            </Link>
            <ThemeToggle className="p-2" />
            <button onClick={() => setSearch(true)} aria-label="Search" className="p-2 transition-opacity hover:opacity-60">
              <Search size={20} strokeWidth={1.4} />
            </button>
            <button
              onClick={() => setCartOpen(true)}
              aria-label={`Open bag, ${mounted ? count : 0} items`}
              className="relative p-2 transition-opacity hover:opacity-60"
            >
              <ShoppingBag size={20} strokeWidth={1.4} />
              <AnimatePresence>
                {mounted && count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={cn("absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[10px] font-semibold", "bg-sand text-night")}
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Desktop mega menu */}
        <AnimatePresence>
          {mega && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-full hidden border-t border-espresso/10 bg-cream shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] lg:block"
            >
              <div className="container-x grid grid-cols-[1fr_1.1fr_1fr] gap-12 py-12">
                <div>
                  <p className="eyebrow mb-6">Shop by category</p>
                  <ul className="space-y-1">
                    {categories.map((c) => (
                      <li key={c.slug}>
                        <Link
                          href={`/shop/${c.slug}`}
                          onMouseEnter={() => setHovered(c.slug)}
                          onFocus={() => setHovered(c.slug)}
                          className={cn(
                            "group flex items-baseline gap-4 py-1.5 font-[family-name:var(--font-display)] text-[30px] leading-tight transition-colors",
                            hovered === c.slug ? "text-espresso" : "text-espresso/40"
                          )}
                        >
                          {c.name}
                          <span className="font-sans text-[11px] tracking-[0.2em] text-clay uppercase opacity-0 transition-opacity group-hover:opacity-100">
                            {getByCategory(c.slug).length} items
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div
                  className="relative grid aspect-[5/4] place-items-center overflow-hidden transition-colors duration-700"
                  style={{ background: categories.find((c) => c.slug === hovered)?.tone }}
                >
                  {featured && (
                    <motion.div key={featured.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="h-[85%]">
                      <PackShot form={featured.form} color={featured.color} accent={featured.accent} label={featured.name} className="h-full w-auto" />
                    </motion.div>
                  )}
                  <p className="absolute bottom-5 left-6 text-[12px] tracking-[0.18em] text-espresso uppercase">
                    {categories.find((c) => c.slug === hovered)?.tagline}
                  </p>
                </div>
                <div className="flex flex-col justify-between">
                  <div className="space-y-4 text-[14px]">
                    <p className="eyebrow mb-6">Discover</p>
                    <Link href="/shop" className="link-underline block w-fit">Shop all</Link>
                    <Link href="/shop?tag=bestseller" className="link-underline block w-fit">Bestsellers</Link>
                    <Link href="/shop?sort=newest" className="link-underline block w-fit">New arrivals</Link>
                    <Link href="/#bundles" className="link-underline block w-fit">Sets</Link>
                  </div>
                  <Link href={`/shop/${hovered}`} className="btn-ghost w-fit">
                    Explore {categories.find((c) => c.slug === hovered)?.name} <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-bone lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="flex h-[76px] items-center justify-between px-5">
              <Logo className="w-[110px]" />
              <button onClick={() => setMenu(false)} aria-label="Close menu" className="p-2">
                <X size={24} strokeWidth={1.3} />
              </button>
            </div>
            <div className="flex h-[calc(100dvh-76px)] flex-col overflow-y-auto px-5 pb-10">
              <button
                onClick={() => setSearch(true)}
                className="mb-8 flex h-12 items-center gap-3 border-b border-espresso/20 text-left text-[15px] text-clay"
              >
                <Search size={18} strokeWidth={1.4} /> Search products
              </button>
              <ul className="space-y-1">
                {categories.map((c, i) => (
                  <motion.li
                    key={c.slug}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + i * 0.04, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link href={`/shop/${c.slug}`} className="flex items-center justify-between py-2.5">
                      <span className="display text-[34px]">{c.name}</span>
                      <span className="text-[11px] tracking-[0.2em] text-clay">{String(i + 1).padStart(2, "0")}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-10 grid grid-cols-2 gap-y-4 border-t border-espresso/10 pt-8 text-[13px] tracking-[0.14em] uppercase">
                <Link href="/shop">Shop all</Link>
                <Link href="/shop?sort=newest">New in</Link>
                <Link href="/about">Our story</Link>
                <Link href="/faq">FAQ</Link>
                <Link href="/contact">Contact</Link>
                <Link href="/shipping">Delivery</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
