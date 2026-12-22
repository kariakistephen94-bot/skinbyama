"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { getByCategory, getCategories } from "@/lib/commerce";
import { PackShot } from "@/components/product/PackShot";


/**
 * Pinned, horizontally-scrolling editorial of the seven categories on desktop;
 * a native swipeable carousel on touch screens.
 */
export function CategoryShowcase() {
  const cats = getCategories();
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const el = track.current!;
      const distance = () => el.scrollWidth - window.innerWidth + 48;
      const tween = gsap.to(el, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
      el.querySelectorAll<HTMLElement>("[data-pack]").forEach((pack) => {
        gsap.fromTo(pack, { yPercent: 8, rotate: -3 }, { yPercent: -6, rotate: 3, ease: "none", scrollTrigger: { trigger: pack, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  // The wrapper div is owned by React; GSAP's pin-spacer is inserted *inside* it,
  // so unmounting removes the wrapper cleanly instead of a moved <section>.
  return (
    <div>
    <section id="discover" ref={section} className="relative overflow-hidden bg-bone py-24 lg:flex lg:h-[100svh] lg:items-center lg:py-0" aria-labelledby="discover-title">
      <div ref={track} className="flex w-full snap-x snap-mandatory gap-4 overflow-x-auto px-5 no-scrollbar sm:px-8 lg:w-max lg:gap-6 lg:overflow-visible lg:px-12">
        <div className="flex w-[82vw] shrink-0 snap-start flex-col justify-end pb-4 sm:w-[46vw] lg:w-[34vw] lg:pb-16 lg:pr-10">
          <p className="eyebrow">The collection</p>
          <h2 id="discover-title" className="display mt-5 text-[clamp(2.8rem,5.5vw,5.4rem)]">
            Seven ways
            <br />
            <em className="text-cocoa">to begin.</em>
          </h2>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-ink/70">
            Lotions for every day, creams for the evening, bars for the basin and scent for the door. Each one is made to sit well with the next.
          </p>
          <p className="mt-10 hidden text-[11px] tracking-[0.24em] text-clay uppercase lg:block">Keep scrolling →</p>
        </div>
        {cats.map((c, i) => {
          const hero = getByCategory(c.slug)[0];
          const n = getByCategory(c.slug).length;
          return (
            <Link
              key={c.slug}
              href={`/shop/${c.slug}`}
              className="group relative flex h-[68svh] min-h-[440px] w-[78vw] shrink-0 snap-start flex-col overflow-hidden sm:w-[44vw] lg:h-[74svh] lg:w-[30vw]"
              style={{ background: c.tone }}
            >
              <div className="flex items-start justify-between p-6 lg:p-8">
                <span className="text-[11px] tracking-[0.24em] text-clay">{String(i + 1).padStart(2, "0")}</span>
                <span className="grid h-10 w-10 place-items-center rounded-full border border-espresso/20 text-espresso transition-all duration-500 group-hover:rotate-45 group-hover:bg-espresso group-hover:text-night">
                  <ArrowUpRight size={16} strokeWidth={1.4} />
                </span>
              </div>
              <div className="relative flex-1">
                <div data-pack className="absolute inset-x-0 bottom-0 top-0 mx-auto w-[86%] transition-transform duration-[1.2s] ease-[var(--ease-luxe)] group-hover:scale-[1.05]">
                  {hero && <PackShot form={hero.form} color={hero.color} accent={hero.accent} label={hero.name} className="h-full w-full" />}
                </div>
              </div>
              <div className="p-6 lg:p-8">
                <p className="text-[11px] tracking-[0.24em] text-clay uppercase">{c.tagline}</p>
                <div className="mt-2 flex items-baseline justify-between">
                  <h3 className="display text-[clamp(2.2rem,3.4vw,3.4rem)]">{c.name}</h3>
                  <span className="text-[12px] text-clay">{n} {n === 1 ? "product" : "products"}</span>
                </div>
              </div>
            </Link>
          );
        })}
        <div className="w-1 shrink-0 lg:w-6" aria-hidden />
      </div>
    </section>
    </div>
  );
}
