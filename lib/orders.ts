import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import { brand } from "./catalog";
import { resolveLines } from "./cart-core";
import type { CartLine } from "./types";

/**
 * Minimal order store. Persists to data/orders.json so the flow works end-to-end
 * on a single server. For serverless hosting, replace read/write with a database
 * (Postgres, Supabase, etc.) — the shape of Order stays the same.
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

const file = path.join(process.cwd(), "data", "orders.json");

async function readAll(): Promise<Order[]> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch {
    return [];
  }
}
async function writeAll(orders: Order[]) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(orders, null, 2));
}

export function quote(lines: CartLine[], zone: Zone) {
  const items = resolveLines(lines).filter((i) => i.product.inStock !== false);
  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const shipping = subtotal >= brand.freeShippingThreshold || subtotal === 0 ? 0 : brand.shipping[zone].fee;
  return { items, subtotal, shipping, total: subtotal + shipping };
}

export async function createOrder(lines: CartLine[], zone: Zone, customer: Customer) {
  const q = quote(lines, zone);
  if (!q.items.length) throw new Error("Your bag is empty.");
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
  const all = await readAll();
  all.push(order);
  await writeAll(all);
  return order;
}

export async function getOrder(ref: string) {
  return (await readAll()).find((o) => o.ref === ref);
}

export async function updateOrder(ref: string, patch: Partial<Order>) {
  const all = await readAll();
  const i = all.findIndex((o) => o.ref === ref);
  if (i < 0) return undefined;
  all[i] = { ...all[i], ...patch };
  await writeAll(all);
  return all[i];
}
