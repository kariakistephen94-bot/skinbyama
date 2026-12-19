/**
 * Commerce data layer. Every page reads products through these functions, so
 * swapping the static catalogue for a real backend (Shopify Storefront,
 * Medusa, Paystack Commerce, a CMS…) means changing this file only.
 */
import { bundles, categories, products } from "./catalog";
import type { CategorySlug, Product, Review } from "./types";

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc" | "name";

export function getCategories() {
  return categories;
}
export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}
export function getProducts() {
  return products;
}
export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}
export function getProductById(id: string) {
  return products.find((p) => p.id === id);
}
export function getByTag(tag: Product["tags"][number], limit = 8) {
  return products.filter((p) => p.tags.includes(tag)).slice(0, limit);
}
export function getByCategory(slug: CategorySlug) {
  return products.filter((p) => p.category === slug);
}
export function getBundles() {
  return bundles.map((b) => {
    const items = b.productIds.map(getProductById).filter(Boolean) as Product[];
    const sum = items.reduce((s, p) => s + p.variants[0].price, 0);
    return { ...b, items, compareAt: sum };
  });
}
export function fromPrice(p: Product) {
  return Math.min(...p.variants.map((v) => v.price));
}
export function getRelated(p: Product, limit = 4) {
  const same = products.filter((x) => x.category === p.category && x.id !== p.id);
  const others = products.filter((x) => x.category !== p.category && x.tags.includes("bestseller"));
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
  return products
    .map((p) => {
      const cat = getCategory(p.category)?.name ?? "";
      const hay = `${p.name} ${cat} ${p.summary} ${p.description}`.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (!hay.includes(w)) return null;
        if (p.name.toLowerCase().includes(w)) score += 3;
        if (cat.toLowerCase().includes(w)) score += 2;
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
