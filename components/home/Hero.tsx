"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Plus } from "lucide-react";
import { defaultVariant, getCategories, getProduct, getProducts } from "@/lib/commerce";
import { useCart } from "@/lib/cart";
import { naira } from "@/lib/format";
import { PackShot } from "@/components/product/PackShot";

const HeroStage = dynamic(() => import("@/components/three/HeroStage"), { ssr: false });


function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Splits a line into per-character spans for the cinematic headline reveal. */
function Chars({ text, className }: { text: string; className?: string }) {
  return (
    <span className={`block overflow-hidden pb-[0.08em] ${className ?? ""}`} aria-hidden>
      {text.split("").map((ch, i) => (
        <span key={i} data-char className="inline-block will-change-transform">
          {ch === " " ? " " : ch}
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  // The house scent; if it has been renamed or hidden, fall back to another product so the hero still works.
  const signature = getProduct("ama-eau-de-parfum") ?? getProducts()[0];
  const categories = getCategories();
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const cursor = useRef<HTMLDivElement>(null);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [chapter, setChapter] = useState(0);
  const add = useCart((s) => s.add);

  useEffect(() => setWebgl(supportsWebGL()), []);

  // Intro + pinned scroll choreography
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const ch = gsap.utils.toArray<HTMLElement>("[data-chapter]");
      gsap.set(ch.slice(1), { autoAlpha: 0 });

      if (reduced) gsap.set("[data-curtain]", { scaleY: 0 });
      if (!reduced) {
        gsap
          .timeline({ defaults: { ease: "expo.out" }, delay: 0.35 })
          .to("[data-curtain]", { scaleY: 0, duration: 1.4, ease: "expo.inOut" }, 0)
          .from("[data-char]", { yPercent: 120, rotate: 8, opacity: 0, duration: 1.5, stagger: 0.035 }, 0.55)
          .from("[data-intro]", { opacity: 0, y: 24, duration: 1.2, stagger: 0.08 }, 0.9)
          .from("[data-rail]", { opacity: 0, x: 20, duration: 1.2 }, 1.2);
      }

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: stage.current,
          start: "top top",
          end: reduced ? "+=1" : "+=230%",
          pin: !reduced,
          scrub: 1,
          onUpdate: (self) => {
            progress.current = self.progress;
            setChapter(self.progress < 0.33 ? 0 : self.progress < 0.72 ? 1 : 2);
          },
        },
      });
      if (!reduced) {
        tl.to(ch[0], { autoAlpha: 0, y: -60, filter: "blur(8px)", duration: 0.3 }, 0.08)
          .fromTo(ch[1], { autoAlpha: 0, y: 60, filter: "blur(8px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.3 }, 0.28)
          .to(ch[1], { autoAlpha: 0, y: -60, filter: "blur(8px)", duration: 0.25 }, 0.6)
          .fromTo(ch[2], { autoAlpha: 0, y: 60, filter: "blur(8px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.3 }, 0.75)
          .to("[data-rail-fill]", { scaleY: 1, ease: "none", duration: 1 }, 0);
      }
    }, wrap);
    return () => ctx.revert();
  }, []);

  // Soft "drag" cursor that trails the pointer over the stage (fine pointers only)
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = cursor.current!;
    const area = stage.current!;
    const pos = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    let raf = 0;
    const move = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      const overUi = (e.target as HTMLElement).closest("a,button");
      el.style.opacity = overUi ? "0" : "1";
    };
    const leave = () => (el.style.opacity = "0");
    const loop = () => {
      pos.x += (target.x - pos.x) * 0.15;
      pos.y += (target.y - pos.y) * 0.15;
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  }, []);

  const goTo = (i: number) => {
    const st = ScrollTrigger.getAll().find((s) => s.trigger === stage.current);
    if (!st) return;
    const stops = [0.02, 0.5, 0.92];
    window.scrollTo({ top: st.start + (st.end - st.start) * stops[i], behavior: "smooth" });
  };

  return (
    // React owns this wrapper; GSAP's pin-spacer lives inside it.
    <div ref={wrap}>
      <section
        id="hero"
        ref={stage}
        aria-label="Introduction"
        className="relative h-[100svh] min-h-[640px] overflow-hidden bg-bone text-espresso"
      >
        {/* Atmosphere */}
        <div aria-hidden className="stage-hero absolute inset-0" />
        <div aria-hidden className="grain absolute inset-0" />

        {/* 3D */}
        <div className="absolute inset-0">
          {webgl === false && (
            <div className="absolute inset-y-[18%] right-[6%] w-[42%] max-md:inset-x-[20%] max-md:top-[14%] max-md:h-[40%] max-md:w-auto">
              <PackShot form="flacon" color="#C9A26B" accent="#2a170a" label="Ama Parfum" className="h-full w-full" />
            </div>
          )}
          {webgl && (
            <div className={`absolute inset-0 transition-opacity duration-[1.6s] ${ready ? "opacity-100" : "opacity-0"}`}>
              <HeroStage progress={progress} onReady={() => setReady(true)} />
            </div>
          )}
        </div>

        {/* Bottom vignette keeps copy readable on small screens */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-bone via-bone/70 to-transparent md:h-[40%] md:from-bone/80" />

        {/* Chapters */}
        <div className="pointer-events-none absolute inset-0 pt-[110px]">
          <div className="container-x relative h-full">
            {/* 01 — Brand */}
            <div className="absolute inset-x-5 bottom-[9svh] sm:inset-x-8 md:bottom-auto md:left-12 md:right-auto md:top-1/2 md:max-w-[620px] md:-translate-y-[42%]">
              <div data-chapter>
              <p data-intro className="eyebrow !text-sand">Body care &amp; fragrance · Lagos</p>
              <h1 className="display mt-5 text-[clamp(2.9rem,9.5vw,9rem)] !leading-[0.9] !text-espresso">
                <span className="sr-only">Skin, in good hands.</span>
                <Chars text="Skin," />
                <Chars text="in good" className="italic text-sand" />
                <Chars text="hands." />
              </h1>
              <p data-intro className="mt-5 max-w-[400px] text-[14px] md:mt-7 leading-relaxed text-espresso/70 md:text-[16px]">
                Body care and fragrance from Lagos. Lotions, creams, bars and scent for the minutes you keep for yourself.
              </p>
              <div data-intro className="pointer-events-auto mt-7 flex flex-wrap gap-3 md:mt-9">
                <Link href="/shop" className="btn-light group">
                  Shop the collection <ArrowRight size={14} className="transition-transform duration-500 group-hover:translate-x-1" />
                </Link>
                <Link href="/shop?tag=bestseller" className="btn hidden border border-espresso/30 sm:inline-flex text-espresso hover:border-espresso hover:bg-espresso hover:text-night">
                  Bestsellers
                </Link>
              </div>
              </div>
            </div>

            {/* 02 — Signature */}
            <div className="absolute inset-x-5 bottom-[9svh] sm:inset-x-8 md:bottom-auto md:left-auto md:right-12 md:top-1/2 md:max-w-[460px] md:-translate-y-1/2">
              <div data-chapter className="invisible opacity-0">
              <p className="eyebrow !text-sand">02 — The house scent</p>
              <h2 className="display mt-5 text-[clamp(2.6rem,7vw,6.4rem)] !leading-[0.92] !text-espresso">
                Ama <em className="text-sand">Eau de Parfum</em>
              </h2>
              <p className="mt-6 max-w-[400px] text-[15px] leading-relaxed text-espresso/70">{signature?.description}</p>
              <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-5">
                <button onClick={() => signature && add(signature.id, defaultVariant(signature).id)} disabled={!signature?.inStock} className="btn-light">
                  {signature && !signature.inStock ? "Sold out" : <><Plus size={14} /> Add to bag — {signature ? naira(defaultVariant(signature).price) : ""}</>}
                </button>
                <Link href={signature ? `/product/${signature.slug}` : "/shop/perfumes"} className="link-underline text-[12px] tracking-[0.2em] text-espresso uppercase">
                  Meet the scent
                </Link>
              </div>
              <p className="mt-6 text-[11px] tracking-[0.22em] text-espresso/45 uppercase">50ml · 100ml</p>
              </div>
            </div>

            {/* 03 — Collection */}
            <div className="absolute inset-x-5 bottom-[8svh] text-center sm:inset-x-8 md:inset-x-12 md:bottom-[9svh]">
              <div data-chapter className="invisible opacity-0">
              <p className="eyebrow !text-sand">03 — The collection</p>
              <h2 className="display mx-auto mt-4 max-w-4xl text-[clamp(2.3rem,6.5vw,6rem)] !leading-[0.95] !text-espresso">
                From basin <em className="text-sand">to pulse point.</em>
              </h2>
              <div className="pointer-events-auto mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-2">
                {categories.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/shop/${c.slug}`}
                    className="border border-espresso/20 bg-espresso/[0.04] px-4 py-2.5 text-[11px] tracking-[0.18em] text-espresso uppercase backdrop-blur-sm transition-colors duration-500 hover:border-espresso hover:bg-espresso hover:text-night"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chapter rail */}
        <nav data-rail aria-label="Hero chapters" className="absolute right-5 top-1/2 hidden -translate-y-1/2 items-center gap-4 lg:flex">
          <div className="relative h-40 w-px bg-espresso/15">
            <div data-rail-fill className="absolute inset-0 origin-top scale-y-0 bg-sand" />
          </div>
          <ol className="flex h-40 flex-col justify-between">
            {["Skin", "Signature", "Collection"].map((l, i) => (
              <li key={l}>
                <button
                  onClick={() => goTo(i)}
                  className={`text-[10px] tracking-[0.24em] uppercase transition-colors ${chapter === i ? "text-espresso" : "text-espresso/35 hover:text-espresso/70"}`}
                >
                  0{i + 1}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {/* Footer strip */}
        <div data-intro className="pointer-events-none absolute inset-x-0 bottom-5 hidden md:block">
          <div className="container-x flex items-end justify-between text-[10px] tracking-[0.26em] text-espresso/45 uppercase">
            <span>Scroll to explore</span>
            <span className="hidden lg:inline">Drag the bottle</span>
          </div>
        </div>

        {/* Drag cursor */}
        <div
          ref={cursor}
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 z-30 grid h-20 w-20 place-items-center rounded-full border border-espresso/40 text-[9px] tracking-[0.24em] text-espresso uppercase opacity-0 backdrop-blur-[2px] transition-opacity duration-300"
        >
          Drag
        </div>

        {/* Opening curtain */}
        <div data-curtain aria-hidden className="pointer-events-none absolute inset-0 z-20 origin-top bg-bone" />
      </section>
    </div>
  );
}
