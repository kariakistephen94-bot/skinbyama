import "server-only";
import { unstable_cache } from "next/cache";
import { applyCatalog, type BrandSettings, type CatalogSnapshot } from "@/lib/catalog-store";
import { supabaseEnabled } from "./config";
import { publicSupabase } from "./server";
import { toBundle, toCategory, toShopProduct, type BundleRow, type CategoryRow, type ProductRow } from "./rows";

/** Cache tag for everything the shop shows. Dashboard edits revalidate it. */
export const CATALOG_TAG = "catalog";

async function fetchSnapshot(): Promise<CatalogSnapshot | null> {
  const db = publicSupabase();
  const [cats, prods, bunds, settings] = await Promise.all([
    db.from("categories").select("*").order("position"),
    db.from("products").select("*, variants(*)").eq("published", true).order("position").order("created_at", { ascending: false }),
    db.from("bundles").select("*, bundle_items(product_id, position)").eq("published", true).order("position"),
    db.from("store_settings").select("brand").eq("id", 1).maybeSingle(),
  ]);
  const error = cats.error ?? prods.error ?? bunds.error ?? settings.error;
  if (error) throw new Error(`Supabase catalogue read failed: ${error.message}`);
  // An empty database has not been seeded yet: keep showing the built-in catalogue.
  if (!cats.data?.length) {
    console.warn("[catalog] Supabase has no categories yet. Showing the built-in catalogue. Run `npm run db:seed`.");
    return null;
  }
  return {
    categories: (cats.data as CategoryRow[]).map(toCategory),
    products: (prods.data as ProductRow[]).map(toShopProduct).filter((p) => p.variants.length > 0),
    bundles: (bunds.data as BundleRow[]).map(toBundle),
    brand: (settings.data?.brand ?? {}) as BrandSettings,
  };
}

const cachedSnapshot = unstable_cache(fetchSnapshot, ["catalog-snapshot-v2"], { tags: [CATALOG_TAG], revalidate: 300 });

/**
 * Loads the live catalogue (cached; dashboard edits refresh it) and applies it for this server
 * process. Returns null when Supabase isn't configured or can't be read, in which case the
 * built-in catalogue stays in use. Call it at the top of any server code that reads products or brand.
 */
export async function loadCatalog(): Promise<CatalogSnapshot | null> {
  if (!supabaseEnabled) return null;
  try {
    const snapshot = await cachedSnapshot();
    applyCatalog(snapshot);
    return snapshot;
  } catch (e) {
    console.error("[catalog]", e);
    return null;
  }
}
