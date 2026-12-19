/**
 * DEMO DATA for the admin dashboard.
 *
 * Every order, customer and stock figure here is generated from a fixed seed so the
 * dashboard can be presented before a real store backend exists. Nothing is stored.
 * Names are fictional and emails use the reserved example.com domain.
 * Replace this module with real queries once orders are persisted.
 */
import { products, categories, brand } from "@/lib/catalog";
import type { CategorySlug, Product } from "@/lib/types";

export type OrderStatus = "pending_payment" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";
export type PaymentMethod = "Card" | "Bank transfer" | "USSD";

export interface DemoLine {
  productId: string;
  name: string;
  category: CategorySlug;
  variant: string;
  quantity: number;
  unitPrice: number;
  total: number;
}
export interface DemoOrder {
  ref: string;
  createdAt: string; // ISO
  status: OrderStatus;
  customerId: string;
  lines: DemoLine[];
  subtotal: number;
  shipping: number;
  total: number;
  payment: PaymentMethod;
  zone: "lagos" | "outside";
  city: string;
  state: string;
  address: string;
}
export interface DemoCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  zone: "lagos" | "outside";
  firstOrderAt: string;
}

// ── Seeded random ────────────────────────────────────────────────────────
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261219);
const pick = <T,>(a: readonly T[]) => a[Math.floor(rand() * a.length)];
const weighted = <T,>(items: readonly (readonly [T, number])[]) => {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let r = rand() * total;
  for (const [v, w] of items) if ((r -= w) <= 0) return v;
  return items[items.length - 1][0];
};

// ── Reference lists ──────────────────────────────────────────────────────
const FIRST = ["Adaeze", "Chioma", "Funmilayo", "Tolu", "Amaka", "Kemi", "Zainab", "Ngozi", "Bisola", "Ifeoma", "Halima", "Temi", "Yetunde", "Nkechi", "Ronke", "Simi", "Damilola", "Uche", "Tunde", "Emeka", "Femi", "Kunle", "Chidi", "Seun", "Morenike", "Aisha", "Hauwa", "Blessing", "Oluchi", "Ebun", "Tiwa", "Ireti", "Somto", "Nneka", "Lola", "Kachi"];
const LAST = ["Okafor", "Adeyemi", "Bello", "Eze", "Okonkwo", "Balogun", "Nwosu", "Lawal", "Ogunleye", "Abubakar", "Ibrahim", "Adebayo", "Chukwu", "Olawale", "Danjuma", "Ekwueme", "Ojo", "Afolabi", "Nnadi", "Salami", "Onyeka", "Bakare"];
const LAGOS_AREAS = ["Lekki", "Ikoyi", "Victoria Island", "Yaba", "Surulere", "Ikeja GRA", "Ajah", "Magodo", "Gbagada", "Maryland", "Ogudu", "Festac"];
const OTHER = [
  ["Abuja", "Federal Capital Territory"], ["Wuse", "Federal Capital Territory"], ["Port Harcourt", "Rivers"], ["Ibadan", "Oyo"],
  ["Enugu", "Enugu"], ["Benin City", "Edo"], ["Abeokuta", "Ogun"], ["Uyo", "Akwa Ibom"], ["Kano", "Kano"], ["Owerri", "Imo"], ["Asaba", "Delta"],
] as const;
const STREETS = ["Admiralty Way", "Ozumba Mbadiwe Ave", "Allen Avenue", "Adeola Odeku St", "Awolowo Road", "Herbert Macaulay Way", "Aminu Kano Crescent", "Ring Road", "Bode Thomas St", "Isaac John St"];

// ── Dates ────────────────────────────────────────────────────────────────
const DAY = 86_400_000;
/** Today at 00:00 UTC, so server and browser agree. */
export const today = (() => {
  const d = new Date();
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
})();
export const HISTORY_DAYS = 180;

// ── Customers ────────────────────────────────────────────────────────────
const customers: DemoCustomer[] = [];
function newCustomer(): DemoCustomer {
  const first = pick(FIRST);
  const last = pick(LAST);
  const lagos = rand() < 0.62;
  const [city, state] = lagos ? [pick(LAGOS_AREAS), "Lagos"] : pick(OTHER);
  const i = customers.length;
  const c: DemoCustomer = {
    id: `c-${(i + 1).toString().padStart(3, "0")}`,
    name: `${first} ${last}`,
    email: `${first}.${last}${i}`.toLowerCase() + "@example.com",
    phone: `080${Math.floor(10_000_000 + rand() * 89_999_999)}`,
    city,
    state,
    zone: lagos ? "lagos" : "outside",
    firstOrderAt: "",
  };
  customers.push(c);
  return c;
}

export function getCustomer(id: string) {
  return customers.find((c) => c.id === id);
}

// ── Products: popularity weights ─────────────────────────────────────────
const popularity = (p: Product) => (p.tags.includes("bestseller") ? 5 : p.tags.includes("featured") ? 3 : 2) * (p.inStock ? 1 : 0.25);
const productWeights = products.map((p) => [p, popularity(p)] as const);

// ── Orders ───────────────────────────────────────────────────────────────
const orders: DemoOrder[] = [];
let seq = 1040;
for (let d = HISTORY_DAYS - 1; d >= 0; d--) {
  const date = today - d * DAY;
  const weekday = new Date(date).getUTCDay();
  const growth = 1 + (HISTORY_DAYS - d) / HISTORY_DAYS; // gentle upward trend
  const weekend = weekday === 5 || weekday === 6 ? 1.35 : 1;
  const expected = 2.4 * growth * weekend;
  const count = Math.max(0, Math.round(expected + (rand() - 0.5) * 3));
  for (let k = 0; k < count; k++) {
    // returning customers become likelier as history grows
    const returning = rand() < 0.36 && customers.length > 15;
    const customer = returning ? pick(customers) : newCustomer();
    const lineCount = weighted([[1, 5], [2, 4], [3, 2], [4, 1]] as const);
    const lines: DemoLine[] = [];
    for (let l = 0; l < lineCount; l++) {
      const p = weighted(productWeights);
      if (lines.some((x) => x.productId === p.id)) continue;
      const v = pick(p.variants);
      const quantity = rand() < 0.82 ? 1 : 2;
      lines.push({ productId: p.id, name: p.name, category: p.category, variant: v.label, quantity, unitPrice: v.price, total: v.price * quantity });
    }
    const subtotal = lines.reduce((s, l) => s + l.total, 0);
    const shipping = subtotal >= brand.freeShippingThreshold ? 0 : brand.shipping[customer.zone].fee;
    const at = date + Math.floor((8 + rand() * 14) * 3_600_000);
    const age = (today - date) / DAY;
    const status: OrderStatus =
      rand() < 0.035 ? "cancelled" : rand() < 0.02 ? "refunded" : age < 1 ? weighted([["pending_payment", 1], ["processing", 3]] as const) : age < 3 ? weighted([["processing", 2], ["shipped", 3]] as const) : age < 7 && customer.zone === "outside" ? "shipped" : "delivered";
    orders.push({
      ref: `SBA-${(seq++).toString(36).toUpperCase().padStart(4, "0")}`,
      createdAt: new Date(at).toISOString(),
      status,
      customerId: customer.id,
      lines,
      subtotal,
      shipping,
      total: subtotal + shipping,
      payment: weighted([["Card", 55], ["Bank transfer", 30], ["USSD", 15]] as const),
      zone: customer.zone,
      city: customer.city,
      state: customer.state,
      address: `${1 + Math.floor(rand() * 48)} ${pick(STREETS)}`,
    });
  }
}
orders.reverse(); // newest first
for (const c of customers) {
  const mine = orders.filter((o) => o.customerId === c.id);
  c.firstOrderAt = mine.length ? mine[mine.length - 1].createdAt : "";
}

// ── Stock ────────────────────────────────────────────────────────────────
export interface StockRow {
  product: Product;
  variant: string;
  variantId: string;
  price: number;
  stock: number;
}
const stock: StockRow[] = products.flatMap((p) =>
  p.variants.map((v) => ({
    product: p,
    variant: v.label,
    variantId: v.id,
    price: v.price,
    stock: !p.inStock ? 0 : rand() < 0.14 ? Math.floor(1 + rand() * 8) : Math.floor(18 + rand() * 120),
  }))
);
export const LOW_STOCK = 10;

// ── Public helpers ───────────────────────────────────────────────────────
export const demo = { orders, customers, stock };
export const categoryName = (slug: CategorySlug) => categories.find((c) => c.slug === slug)?.name ?? slug;

/** Revenue counts paid orders only (not pending, cancelled or refunded). */
export const countsAsSale = (o: DemoOrder) => o.status !== "cancelled" && o.status !== "refunded" && o.status !== "pending_payment";

export function inRange(o: DemoOrder, fromDaysAgo: number, toDaysAgo = 0) {
  const t = Date.parse(o.createdAt);
  return t >= today - (fromDaysAgo - 1) * DAY && t < today + DAY - toDaysAgo * DAY;
}

export const statusLabel: Record<OrderStatus, string> = {
  pending_payment: "Awaiting payment",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};
