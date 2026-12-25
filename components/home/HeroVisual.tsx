"use client";
import { Component, useEffect, useRef, useState } from "react";
import type { SceneProps } from "@/components/three/parts";
import { cn } from "@/lib/format";

/** If WebGL fails, the still picture underneath stays. */
class Quiet extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Holds a hero's 3D scene. Still pictures of it (public/brand/<still>-wide-light.webp and so on) show
 * first; the live scene loads once the page is idle and fades in over them. It stops drawing off screen.
 */
export function HeroVisual({ still, className, fit, children }: { still: string; className?: string; fit?: string; children: (props: SceneProps) => React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const gl = document.createElement("canvas").getContext("webgl2");
    if (saveData || !gl) return;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    const start = () => setLoad(true);
    const idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 1800 }) : window.setTimeout(start, 400);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (box.current) io.observe(box.current);
    return () => {
      io.disconnect();
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle as number);
      else clearTimeout(idle as number);
    };
  }, []);

  return (
    <div ref={box} aria-hidden data-hero-visual={still} className={cn("relative", className)}>
      {(["light", "dark"] as const).map((theme) => (
        <picture key={theme} className={cn("transition-opacity duration-700", ready && "opacity-0", theme === "light" ? "on-light-only" : "on-dark-only")}>
          <source media="(min-width: 1024px)" srcSet={`/brand/${still}-wide-${theme}.webp`} />
          {/* Lazy, so the other theme's picture is never downloaded. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/brand/${still}-tall-${theme}.webp`} alt="" loading={theme === "light" ? "eager" : "lazy"} className={cn("absolute inset-0 h-full w-full object-contain", fit)} />
        </picture>
      ))}
      {load && (
        <Quiet>
          <div className={cn("absolute inset-0 transition-opacity duration-1000", ready ? "opacity-100" : "opacity-0")}>
            {children({ active: visible, onReady: () => setReady(true) })}
          </div>
        </Quiet>
      )}
    </div>
  );
}
