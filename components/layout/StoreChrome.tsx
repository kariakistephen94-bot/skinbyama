"use client";
import { useSelectedLayoutSegment } from "next/navigation";

/**
 * Renders the storefront's header, footer and overlays everywhere except the admin area. It goes by the
 * route, not the address: on the admin subdomain the address has no /admin in it.
 */
export function StoreChrome({ children }: { children: React.ReactNode }) {
  if (useSelectedLayoutSegment() === "admin") return null;
  return <>{children}</>;
}
