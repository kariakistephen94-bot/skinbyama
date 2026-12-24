export type CategorySlug =
  | "lotions"
  | "body-creams"
  | "soaps"
  | "supplements"
  | "perfumes"
  | "deodorants"
  | "body-sprays";

/** Packaging silhouette used to render a product when no photography is available. */
export type PackForm =
  | "pump"
  | "jar"
  | "bar"
  | "tub"
  | "flacon"
  | "stick"
  | "mist"
  | "tube";

export interface Category {
  slug: CategorySlug;
  name: string;
  tagline: string;
  description: string;
  /** Backdrop tone for editorial presentation */
  tone: string;
  form: PackForm;
}

export interface Variant {
  id: string;
  label: string; // e.g. "250ml"
  price: number; // in Naira (kobo-free integer)
  /** Set by the shop catalogue when this size has no units left. */
  soldOut?: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  /** The company that makes it, e.g. "Acme". Skin by Ama is the shop, not the maker. */
  brand?: string;
  category: CategorySlug;
  /** One-line summary for cards */
  summary: string;
  /** Long-form description for the product page */
  description: string;
  variants: Variant[];
  form: PackForm;
  /** Pack colour (liquid/body) and accent (cap/label) */
  color: string;
  accent: string;
  /** Optional real photography under /public/products. Rendered in preference to the illustrated pack. */
  images?: string[];
  /** Only list ingredients that have been verified against the physical pack. */
  ingredients?: string[];
  /** Only list usage directions supplied by the brand. */
  howToUse?: string;
  scentNotes?: string[];
  tags: ("bestseller" | "new" | "featured")[];
  inStock: boolean;
  createdAt: string;
}

export interface Bundle {
  id: string;
  slug: string;
  name: string;
  description: string;
  productIds: string[];
  /** Bundle price; savings are computed from the real sum of items, never invented. */
  price: number;
}

export interface CartLine {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number;
  body: string;
  date: string;
}
