/**
 * Commerce data layer. Every page reads products through these functions. They read the
 * current catalogue (lib/catalog-store.ts): the live Supabase catalogue when it is connected,
 * otherwise the static one in lib/catalog.ts.
 */
import { currentCatalog } from "./catalog-store";
import type { CategorySlug, Product, Review } from "./types";

const categoriesNow = () => currentCatalog().categories;
const productsNow = () => currentCatalog().products;

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc" | "name";

export function getCategories() {
  return categoriesNow();
}
export function getCategory(slug: string) {
  return categoriesNow().find((c) => c.slug === slug);
}
export const brandSlug = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
/** The brands in the shop, A to Z, with how many products each has. */
export function getBrands() {
  const m = new Map<string, { slug: string; name: string; count: number }>();
  for (const p of productsNow()) {
    if (!p.brand) continue;
    const slug = brandSlug(p.brand) || p.brand;
    const b = m.get(slug);
    if (b) b.count++;
    else m.set(slug, { slug, name: p.brand, count: 1 });
  }
  return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
}
export function getProducts() {
  return productsNow();
}
export function getProduct(slug: string) {
  return productsNow().find((p) => p.slug === slug);
}
export function getProductById(id: string) {
  return productsNow().find((p) => p.id === id);
}
export function getByTag(tag: Product["tags"][number], limit = 8) {
  return productsNow().filter((p) => p.tags.includes(tag)).slice(0, limit);
}
export function getByCategory(slug: CategorySlug) {
  return productsNow().filter((p) => p.category === slug);
}
export function getBundles() {
  return currentCatalog()
    .bundles.map((b) => {
      const items = b.productIds.map(getProductById).filter(Boolean) as Product[];
      const sum = items.reduce((s, p) => s + (p.variants[0]?.price ?? 0), 0);
      return { ...b, items, compareAt: sum };
    })
    // A set is only offered while every product in it is in the shop.
    .filter((b) => b.items.length > 0 && b.items.length === b.productIds.length);
}
/** The size added by one-tap buttons: the first one that can be bought. */
export function defaultVariant(p: Product) {
  return p.variants.find((v) => !v.soldOut) ?? p.variants[0];
}
/** Sets are made of each product's first size, so that size must be available. */
export function bundleInStock(items: Product[]) {
  return items.every((p) => p.inStock && !p.variants[0]?.soldOut);
}
export function fromPrice(p: Product) {
  return p.variants.length ? Math.min(...p.variants.map((v) => v.price)) : 0;
}
export function getRelated(p: Product, limit = 4) {
  const same = productsNow().filter((x) => x.category === p.category && x.id !== p.id);
  const others = productsNow().filter((x) => x.category !== p.category && x.tags.includes("bestseller"));
  return [...same, ...others].slice(0, limit);
}
/** Reviews: none are published until real, verified customer reviews exist. */
export function getReviews(_productId: string): Review[] {
  return [];
}

export function searchProducts(q: string) {
  const term = q.trim().toLowerCase();
  if (!term) return [];
  const words = term.split(/\s+/);
  return productsNow()
    .map((p) => {
      const cat = getCategory(p.category)?.name ?? "";
      const hay = `${p.brand ?? ""} ${p.name} ${cat} ${p.summary} ${p.description}`.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (!hay.includes(w)) return null;
        if (p.name.toLowerCase().includes(w)) score += 3;
        if (cat.toLowerCase().includes(w)) score += 2;
        if (p.brand?.toLowerCase().includes(w)) score += 3;
        score += 1;
      }
      return { p, score };
    })
    .filter(Boolean)
    .sort((a, b) => b!.score - a!.score)
    .map((x) => x!.p);
}

export function sortProducts(list: Product[], sort: SortKey) {
  const arr = [...list];
  switch (sort) {
    case "newest":
      return arr.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "price-asc":
      return arr.sort((a, b) => fromPrice(a) - fromPrice(b));
    case "price-desc":
      return arr.sort((a, b) => fromPrice(b) - fromPrice(a));
    case "name":
      return arr.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return arr.sort((a, b) => b.tags.length - a.tags.length);
  }
}
