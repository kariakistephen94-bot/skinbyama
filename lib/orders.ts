import "server-only";
import { randomBytes } from "crypto";
import { brand } from "./catalog";
import { resolveLines } from "./cart-core";
import type { CartLine } from "./types";

/**
 * Demo mode: orders are priced and validated on the server but NOT stored anywhere.
 * The confirmation page reads the order back from the shopper's own browser tab
 * (sessionStorage). Connect a database here before taking real orders.
 */
export type Zone = "lagos" | "outside";
export interface Customer {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  notes?: string;
}
export interface Order {
  ref: string;
  createdAt: string;
  status: "pending_payment" | "paid" | "failed";
  customer: Customer;
  zone: Zone;
  lines: { name: string; variant: string; quantity: number; unitPrice: number; total: number }[];
  subtotal: number;
  shipping: number;
  total: number;
  paystack?: { reference: string; channel?: string; paidAt?: string };
}

/** An error whose message is safe to show the customer. */
export class OrderError extends Error {}

export function quote(lines: CartLine[], zone: Zone) {
  const items = resolveLines(lines).filter((i) => i.product.inStock !== false);
  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const shipping = subtotal >= brand.freeShippingThreshold || subtotal === 0 ? 0 : brand.shipping[zone].fee;
  return { items, subtotal, shipping, total: subtotal + shipping };
}

export async function createOrder(lines: CartLine[], zone: Zone, customer: Customer) {
  const q = quote(lines, zone);
  if (!q.items.length) throw new OrderError("Your bag is empty, or the items in it are no longer available.");
  const order: Order = {
    ref: `SBA-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`,
    createdAt: new Date().toISOString(),
    status: "pending_payment",
    customer,
    zone,
    lines: q.items.map((i) => ({ name: i.product.name, variant: i.variant.label, quantity: i.quantity, unitPrice: i.variant.price, total: i.total })),
    subtotal: q.subtotal,
    shipping: q.shipping,
    total: q.total,
  };
  return order;
}
