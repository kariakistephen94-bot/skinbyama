"use client";
import { applyCatalog, type CatalogSnapshot } from "@/lib/catalog-store";

/**
 * Applies the live catalogue (loaded on the server) before any child renders, so client
 * components keep reading products synchronously through lib/commerce.ts.
 * Applying is idempotent, so doing it during render is safe.
 */
export function CatalogProvider({ snapshot, children }: { snapshot: CatalogSnapshot | null; children: React.ReactNode }) {
  applyCatalog(snapshot);
  return <>{children}</>;
}
