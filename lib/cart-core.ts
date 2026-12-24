import { bundleInStock, getBundles, getProductById } from "./commerce";
import type { CartLine, Product, Variant } from "./types";

export type ResolvedLine = CartLine & {
  product: Product;
  variant: Variant;
  total: number;
  href: string;
  isBundle: boolean;
  bundleItems?: Product[];
};

export function resolveLines(lines: CartLine[]): ResolvedLine[] {
  const bundles = getBundles();
  return lines
    .map((l): ResolvedLine | null => {
      const bundle = bundles.find((b) => b.id === l.productId);
      if (bundle) {
        const lead = bundle.items[0];
        return {
          ...l,
          product: { ...lead, id: bundle.id, name: bundle.name, brand: undefined, inStock: bundleInStock(bundle.items) },
          variant: { id: "set", label: `Set of ${bundle.items.length}`, price: bundle.price },
          total: bundle.price * l.quantity,
          href: "/#bundles",
          isBundle: true,
          bundleItems: bundle.items,
        };
      }
      const product = getProductById(l.productId);
      const variant = product?.variants.find((v) => v.id === l.variantId);
      if (!product || !variant) return null;
      return { ...l, product, variant, total: variant.price * l.quantity, href: `/product/${product.slug}`, isBundle: false };
    })
    .filter((x): x is ResolvedLine => x !== null);
}

