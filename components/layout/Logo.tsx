import Image from "next/image";
import { cn } from "@/lib/format";

/**
 * The brand's own logo artwork, trimmed to transparent PNGs.
 * "light" is the cream logo (for dark backgrounds), "dark" the ink logo (for light ones).
 * "auto" (default) renders both and shows the one that suits the current theme (see globals.css).
 */
export function Logo({ tone = "auto", className }: { tone?: "auto" | "dark" | "light"; className?: string }) {
  const img = (t: "dark" | "light", extra?: string) => (
    <Image
      src={t === "dark" ? "/brand/logo-ink.png" : "/brand/logo-cream.png"}
      alt="Skin by Ama"
      width={920}
      height={395}
      priority
      className={cn("h-auto select-none", className, extra)}
    />
  );
  if (tone !== "auto") return img(tone);
  return (
    <>
      {img("light", "on-dark-only")}
      {img("dark", "on-light-only")}
    </>
  );
}
