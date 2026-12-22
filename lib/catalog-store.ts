/**
 * The catalogue the store is currently rendering.
 *
 * Starts as the static catalogue in lib/catalog.ts. When Supabase is connected, the root layout
 * loads the live catalogue on the server (lib/supabase/catalog.ts) and hands it to
 * <CatalogProvider>, which applies it in the browser too, so every component can keep reading
 * products synchronously through lib/commerce.ts. The catalogue is the same for every visitor,
 * so one shared copy per process is safe.
 */
import { brand, bundles, categories, products } from "./catalog";
import type { Bundle, Category, Product } from "./types";

export type Brand = typeof brand;
/** The parts of the brand an admin can edit from the dashboard. */
export type BrandSettings = Partial<Pick<Brand, "email" | "phone" | "whatsapp" | "instagram" | "city" | "freeShippingThreshold">> & {
  shipping?: { [K in keyof Brand["shipping"]]?: Partial<Brand["shipping"][K]> };
};

export interface CatalogSnapshot {
  categories: Category[];
  products: Product[];
  bundles: Bundle[];
  brand: BrandSettings;
}

const defaults: Brand = JSON.parse(JSON.stringify(brand));
let current: Omit<CatalogSnapshot, "brand"> = { categories, products, bundles };
let appliedBrand = "";

export function currentCatalog() {
  return current;
}

export function staticBrand(): Brand {
  return JSON.parse(JSON.stringify(defaults));
}

/** Merge saved settings over the defaults, in place, so existing `brand` imports see them. */
function applyBrand(s: BrandSettings) {
  const key = JSON.stringify(s);
  if (key === appliedBrand) return;
  appliedBrand = key;
  const { shipping, ...rest } = s;
  Object.assign(brand, defaults, rest, {
    shipping: {
      lagos: { ...defaults.shipping.lagos, ...shipping?.lagos },
      outside: { ...defaults.shipping.outside, ...shipping?.outside },
    },
  });
}

export function applyCatalog(s: CatalogSnapshot | null | undefined) {
  if (!s) return;
  if (current.products !== s.products || current.categories !== s.categories || current.bundles !== s.bundles)
    current = { categories: s.categories, products: s.products, bundles: s.bundles };
  applyBrand(s.brand ?? {});
}
