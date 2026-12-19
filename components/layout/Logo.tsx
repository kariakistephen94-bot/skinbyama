import Image from "next/image";
import { cn } from "@/lib/format";

/** The brand's own logo artwork, trimmed to transparent PNGs (dark + light). */
export function Logo({ tone = "light", className }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <Image
      src={tone === "dark" ? "/brand/logo-ink.png" : "/brand/logo-cream.png"}
      alt="Skin by Ama"
      width={920}
      height={395}
      priority
      className={cn("h-auto select-none", className)}
    />
  );
}
