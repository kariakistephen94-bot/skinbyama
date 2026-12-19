"use client";
import { usePathname } from "next/navigation";

/** Renders the storefront's header, footer and overlays everywhere except the admin area. */
export function StoreChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return <>{children}</>;
}
