/** Database rows ↔ app types. Shared by the storefront loader and the dashboard. */
import type { Bundle, Category, CategorySlug, PackForm, Product } from "@/lib/types";

export interface VariantRow {
  product_id: string;
  id: string;
  label: string;
  price: number;
  stock: number;
  position: number;
}
export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  brand?: string | null; // missing until the product_brand migration has run
  category: string;
  summary: string;
  description: string;
  form: string;
  color: string;
  accent: string;
  images: string[] | null;
  ingredients: string[] | null;
  how_to_use: string | null;
  scent_notes: string[] | null;
  tags: string[] | null;
  in_stock: boolean;
  published: boolean;
  position: number;
  created_at: string;
  variants?: VariantRow[];
}
export interface CategoryRow {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  tone: string;
  form: string;
  position: number;
}
export interface BundleRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  published: boolean;
  position: number;
  bundle_items?: { product_id: string; position: number }[];
}

const byPosition = <T extends { position: number }>(a: T, b: T) => a.position - b.position;

export function toCategory(r: CategoryRow): Category {
  return { slug: r.slug as CategorySlug, name: r.name, tagline: r.tagline, description: r.description, tone: r.tone, form: r.form as PackForm };
}

export function toProduct(r: ProductRow): Product {
  const variants = [...(r.variants ?? [])].sort(byPosition).map((v) => ({ id: v.id, label: v.label, price: v.price }));
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    ...(r.brand?.trim() ? { brand: r.brand.trim() } : {}),
    category: r.category as CategorySlug,
    summary: r.summary,
    description: r.description,
    variants,
    form: r.form as PackForm,
    color: r.color,
    accent: r.accent,
    ...(r.images?.length ? { images: r.images } : {}),
    ...(r.ingredients?.length ? { ingredients: r.ingredients } : {}),
    ...(r.how_to_use ? { howToUse: r.how_to_use } : {}),
    ...(r.scent_notes?.length ? { scentNotes: r.scent_notes } : {}),
    tags: (r.tags ?? []) as Product["tags"],
    inStock: r.in_stock,
    createdAt: String(r.created_at).slice(0, 10),
  };
}

/** For the shop: a size with no units left is sold out, and so is a product with none in any size. */
export function toShopProduct(r: ProductRow): Product {
  const product = toProduct(r);
  const stock = new Map((r.variants ?? []).map((v) => [v.id, v.stock]));
  const variants = product.variants.map((v) => ((stock.get(v.id) ?? 0) > 0 ? v : { ...v, soldOut: true }));
  return { ...product, variants, inStock: product.inStock && variants.some((v) => !v.soldOut) };
}

export function toBundle(r: BundleRow): Bundle {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description,
    price: r.price,
    productIds: [...(r.bundle_items ?? [])].sort(byPosition).map((i) => i.product_id),
  };
}
