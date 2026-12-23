/** Dashboard types and helpers shared by demo data, live Supabase data and the UI. */
import { getCategory } from "@/lib/commerce";
import type { CategorySlug, Product } from "@/lib/types";

export type OrderStatus = "pending_payment" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";
/** "Card", "Bank transfer", "USSD", or "—" before payment. */
export type PaymentMethod = string;

export interface AdminLine {
  productId: string;
  variantId?: string;
  name: string;
  category: CategorySlug | string;
  variant: string;
  quantity: number;
  unitPrice: number;
  total: number;
}
export interface AdminOrder {
  ref: string;
  createdAt: string; // ISO
  status: OrderStatus;
  customerId: string;
  /** Who this order is for, as typed at checkout (the customer record keeps only the latest details). */
  recipient?: { name: string; phone: string };
  lines: AdminLine[];
  subtotal: number;
  shipping: number;
  total: number;
  payment: PaymentMethod;
  zone: "lagos" | "outside";
  city: string;
  state: string;
  address: string;
  notes?: string;
}
export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  zone: "lagos" | "outside";
  firstOrderAt: string;
}
export type AdminProduct = Product & { published: boolean };
export interface StockRow {
  product: AdminProduct;
  variant: string;
  variantId: string;
  price: number;
  stock: number;
}
export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  product: string | null;
  handled: boolean;
  createdAt: string;
}
export interface Subscriber {
  email: string;
  createdAt: string;
}

export interface AdminData {
  mode: "live" | "demo";
  /** Start of today (UTC, ms), so server and browser agree on date ranges. */
  today: number;
  orders: AdminOrder[]; // newest first
  customers: AdminCustomer[];
  stock: StockRow[];
  messages: ContactMessage[];
  subscribers: Subscriber[];
  user: { email: string } | null;
}

export const LOW_STOCK = 10;
export const DAY = 86_400_000;
export const startOfTodayUTC = () => {
  const d = new Date();
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
};

export const categoryName = (slug: string) => (slug === "sets" ? "Sets" : getCategory(slug)?.name ?? slug);

/** Revenue counts paid orders only (not pending, cancelled or refunded). */
export const countsAsSale = (o: AdminOrder) => o.status !== "cancelled" && o.status !== "refunded" && o.status !== "pending_payment";

/** Orders placed between `fromDaysAgo` days ago (inclusive) and `toDaysAgo` days ago. */
export function inRange(o: AdminOrder, today: number, fromDaysAgo: number, toDaysAgo = 0) {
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
