"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Fades/lifts its children (or [data-reveal] descendants) into view once. */
export function Reveal({ children, className, as: Tag = "div", stagger = 0.08, y = 28 }: { children: React.ReactNode; className?: string; as?: React.ElementType; stagger?: number; y?: number }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current!;
    const targets = el.querySelectorAll("[data-reveal]");
    const ctx = gsap.context(() => {
      gsap.from(targets.length ? targets : el, {
        opacity: 0,
        y,
        duration: 1.1,
        ease: "expo.out",
        stagger,
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    }, el);
    return () => ctx.revert();
  }, [stagger, y]);
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

export function SectionHeading({ eyebrow, title, action }: { eyebrow: string; title: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-10 flex flex-col gap-6 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p data-reveal className="eyebrow">{eyebrow}</p>
        <h2 data-reveal className="display mt-4 text-[clamp(2.4rem,5vw,4.2rem)]">{title}</h2>
      </div>
      {action && <div data-reveal>{action}</div>}
    </div>
  );
}
