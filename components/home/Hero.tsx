"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { getByCategory, getCategories } from "@/lib/commerce";
import { HeroVisual } from "./HeroVisual";

const DisplayScene = dynamic(() => import("@/components/three/DisplayScene"), { ssr: false });

/** The shop's categories on a turning 3D display, with a link to the one in front. */
export function Hero() {
  const categories = getCategories();
  const [turn, setTurn] = useState(0);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const n = categories.length;

  // Turns by itself until the shopper takes over.
  useEffect(() => {
    if (!auto || paused || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setTurn((x) => x + 1), 3800);
    return () => clearInterval(t);
  }, [auto, paused, n]);

  if (!n) return null;
  const go = (by: number) => {
    setAuto(false);
    setTurn((x) => x + by);
  };
  const current = categories[((turn % n) + n) % n];
  const count = getByCategory(current.slug).length;
  const arrow = "grid h-12 w-12 shrink-0 place-items-center rounded-full border border-espresso/25 text-espresso transition-colors hover:border-espresso hover:bg-espresso hover:text-night";

  return (
    <section
      className="hero-stage relative overflow-hidden lg:h-[min(calc(100svh-150px),760px)] lg:min-h-[600px]"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="container-x relative z-10 pt-9 text-center lg:pt-12">
        <h1 className="font-headline text-[clamp(2.4rem,5vw,4.4rem)] font-normal leading-[1] tracking-[-0.035em] text-balance text-espresso">
          Good things for <span className="text-sand">your skin</span>
        </h1>
        <p className="mx-auto mt-4 max-w-[32rem] text-[16px] leading-relaxed text-ink/85">
          Body care, perfume and supplements from different brands, delivered across Nigeria.
        </p>
      </div>
      <HeroVisual still="hero" className="-mt-4 h-[330px] sm:h-[400px] lg:absolute lg:inset-0 lg:mt-0 lg:h-auto" fit="lg:object-cover">
        {(p) => <DisplayScene {...p} forms={categories.map((c) => c.form)} turn={turn} />}
      </HeroVisual>
      <div className="container-x relative z-10 flex items-center justify-center gap-4 pb-8 lg:absolute lg:inset-x-0 lg:bottom-7 lg:pb-0">
        <button onClick={() => go(-1)} aria-label="Previous category" className={arrow}><ChevronLeft size={20} /></button>
        <Link href={`/shop/${current.slug}`} className="btn-primary min-w-[220px] flex-col !gap-0 !h-14 leading-tight sm:min-w-[260px]">
          <span className="flex items-center gap-2 text-[16px]">{current.name} <ArrowRight size={16} /></span>
          <span className="text-[12px] font-normal opacity-75">{count} {count === 1 ? "product" : "products"}</span>
        </Link>
        <button onClick={() => go(1)} aria-label="Next category" className={arrow}><ChevronRight size={20} /></button>
      </div>
    </section>
  );
}
