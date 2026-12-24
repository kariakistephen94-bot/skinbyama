import "server-only";
import { randomBytes } from "crypto";
import { brand } from "./catalog";
import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { sendPaymentConfirmed } from "./email";
import { resolveLines, type ResolvedLine } from "./cart-core";
import { supabaseEnabled } from "./supabase/config";
import { CATALOG_TAG } from "./supabase/catalog";
import { serviceSupabase } from "./supabase/server";
import type { CartLine } from "./types";

/**
 * Orders are priced and validated on the server from the current catalogue.
 * With Supabase connected they are saved (customers, orders, order_lines) and read back by
 * reference. Without it (demo mode) nothing is stored: the confirmation page reads the order
 * from the shopper's own browser tab (sessionStorage).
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
/** What the shopper sees. "paid" covers every status after payment (processing, shipped, delivered). */
export type ShopperStatus = "pending_payment" | "paid" | "failed" | "cancelled";
export interface Order {
  ref: string;
  createdAt: string;
  status: ShopperStatus;
  customer: Customer;
  zone: Zone;
  lines: { name: string; variant: string; quantity: number; unitPrice: number; total: number }[];
  subtotal: number;
  shipping: number;
  total: number;
  paystack?: { reference: string; channel?: string; paidAt?: string };
  /** How and when it was paid, once it has been. */
  payment?: { method?: string; paidAt?: string };
}

/** An error whose message is safe to show the customer. */
export class OrderError extends Error {}

export function quote(lines: CartLine[], zone: Zone) {
  const items = resolveLines(lines).filter((i) => i.product.inStock !== false);
  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const shipping = subtotal >= brand.freeShippingThreshold || subtotal === 0 ? 0 : brand.shipping[zone].fee;
  return { items, subtotal, shipping, total: subtotal + shipping };
}

/** Checks the bag against current stock (not the cached catalogue), so sold-out units can't be ordered. */
async function checkStock(items: ResolvedLine[]) {
  const wanted = new Map<string, { productId: string; variantId: string; name: string; quantity: number }>();
  const want = (productId: string, variant: { id: string; label: string }, name: string, quantity: number) => {
    const key = `${productId}:${variant.id}`;
    const w = wanted.get(key) ?? { productId, variantId: variant.id, name: `${name} (${variant.label})`, quantity: 0 };
    wanted.set(key, { ...w, quantity: w.quantity + quantity });
  };
  for (const i of items) {
    // A set takes one of each product in it, in its first size.
    if (i.isBundle) i.bundleItems?.forEach((p) => want(p.id, p.variants[0], p.name, i.quantity));
    else want(i.product.id, i.variant, i.product.name, i.quantity);
  }
  const { data, error } = await serviceSupabase()
    .from("variants")
    .select("product_id, id, stock")
    .in("product_id", [...new Set([...wanted.values()].map((w) => w.productId))]);
  if (error) throw new Error(`stock check failed: ${error.message}`);
  const stock = new Map((data as { product_id: string; id: string; stock: number }[]).map((v) => [`${v.product_id}:${v.id}`, v.stock]));
  for (const [key, w] of wanted) {
    const left = stock.get(key) ?? 0;
    if (left <= 0) throw new OrderError(`${w.name} has just sold out. Please remove it from your bag to continue.`);
    if (left < w.quantity) throw new OrderError(`We only have ${left} of ${w.name} left. Please lower the quantity in your bag to continue.`);
  }
}

/** "Maker Product", as shown on orders, emails and receipts. */
const fullName = (p: { name: string; brand?: string }) => (p.brand && !p.name.toLowerCase().startsWith(p.brand.toLowerCase()) ? `${p.brand} ${p.name}` : p.name);

export async function createOrder(lines: CartLine[], zone: Zone, customer: Customer) {
  // Never drop a sold-out item silently: the shopper would get a smaller order than the one they saw.
  const soldOut = resolveLines(lines).find((i) => i.product.inStock === false || i.variant.soldOut);
  if (soldOut) throw new OrderError(`${soldOut.product.name} (${soldOut.variant.label}) is sold out. Please remove it from your bag to continue.`);
  const q = quote(lines, zone);
  if (!q.items.length) throw new OrderError("Your bag is empty, or the items in it are no longer available.");
  if (supabaseEnabled) await checkStock(q.items);
  const order: Order = {
    ref: `SBA-${Date.now().toString(36).toUpperCase()}-${randomBytes(4).toString("hex").toUpperCase()}`,
    createdAt: new Date().toISOString(),
    status: "pending_payment",
    customer,
    zone,
    lines: q.items.map((i) => ({ name: fullName(i.product), variant: i.variant.label, quantity: i.quantity, unitPrice: i.variant.price, total: i.total })),
    subtotal: q.subtotal,
    shipping: q.shipping,
    total: q.total,
  };

  if (supabaseEnabled) {
    const { error } = await serviceSupabase().rpc("create_order", {
      p_order: {
        ref: order.ref,
        email: customer.email,
        phone: customer.phone,
        first_name: customer.firstName,
        last_name: customer.lastName,
        address: customer.address,
        city: customer.city,
        state: customer.state,
        notes: customer.notes ?? "",
        zone,
        subtotal: order.subtotal,
        shipping: order.shipping,
        total: order.total,
      },
      p_lines: q.items.map((i) => ({
        product_id: i.product.id,
        variant_id: i.variant.id,
        name: fullName(i.product),
        variant_label: i.variant.label,
        category: i.isBundle ? "sets" : i.product.category,
        quantity: i.quantity,
        unit_price: i.variant.price,
        total: i.total,
      })),
    });
    if (error) throw new Error(`create_order failed: ${error.message}`);
  }
  return order;
}

/** Remember which Paystack transaction belongs to the order. */
export async function attachPaystackReference(ref: string, reference: string) {
  if (!supabaseEnabled) return;
  const { error } = await serviceSupabase().from("orders").update({ paystack_reference: reference }).eq("ref", ref);
  if (error) console.error("[orders] could not save Paystack reference:", error.message);
}

const toShopperStatus = (s: string): ShopperStatus =>
  s === "processing" || s === "shipped" || s === "delivered" ? "paid" : s === "cancelled" || s === "refunded" ? "cancelled" : "pending_payment";

interface OrderRow {
  ref: string;
  created_at: string;
  status: string;
  email: string;
  phone: string;
  first_name: string;
  last_name: string;
  address: string;
  city: string;
  state: string;
  notes: string;
  zone: Zone;
  subtotal: number;
  shipping: number;
  total: number;
  payment_method: string | null;
  paystack_reference: string | null;
  paid_at: string | null;
  order_lines: { name: string; variant_label: string; quantity: number; unit_price: number; total: number; id: number }[];
}

/** Reads a saved order by reference (Supabase only). Returns null when unknown or in demo mode. */
export async function getOrder(ref: string): Promise<Order | null> {
  if (!supabaseEnabled || !/^SBA-[A-Z0-9-]{4,40}$/.test(ref)) return null;
  const { data, error } = await serviceSupabase().from("orders").select("*, order_lines(*)").eq("ref", ref).maybeSingle<OrderRow>();
  if (error) throw new Error(`order read failed: ${error.message}`);
  if (!data) return null;
  return {
    ref: data.ref,
    createdAt: data.created_at,
    status: toShopperStatus(data.status),
    customer: {
      email: data.email,
      phone: data.phone,
      firstName: data.first_name,
      lastName: data.last_name,
      address: data.address,
      city: data.city,
      state: data.state,
      notes: data.notes,
    },
    zone: data.zone,
    lines: [...data.order_lines]
      .sort((a, b) => a.id - b.id)
      .map((l) => ({ name: l.name, variant: l.variant_label, quantity: l.quantity, unitPrice: l.unit_price, total: l.total })),
    subtotal: data.subtotal,
    shipping: data.shipping,
    total: data.total,
    ...(data.paid_at ? { payment: { method: data.payment_method ?? undefined, paidAt: data.paid_at } } : {}),
    ...(data.paystack_reference ? { paystack: { reference: data.paystack_reference, channel: data.payment_method ?? undefined, paidAt: data.paid_at ?? undefined } } : {}),
  };
}

/** Emails the shopper (and the store) after the response is sent. Call it when an order becomes paid. */
export function emailPaymentConfirmed(ref: string) {
  after(async () => {
    try {
      const order = await getOrder(ref);
      if (order?.status === "paid") await sendPaymentConfirmed(order);
    } catch (e) {
      console.error("[email] payment confirmation:", e);
    }
  });
}

/** `rejected`: the payment can never match (unknown order or wrong amount), so retrying won't help. */
export class PaymentError extends Error {
  readonly rejected: boolean;
  constructor(message: string, code?: string) {
    super(message);
    this.rejected = code === "P0002" || code === "22023";
  }
}

/**
 * Marks an order paid after Paystack confirmed the charge. The database checks the amount
 * against the saved total and takes the units out of stock, once.
 */
export async function recordPayment(tx: { reference: string; amount: number; channel?: string; paid_at?: string }, ref = tx.reference) {
  if (!supabaseEnabled) return null;
  const before = await getOrder(ref);
  const { data, error } = await serviceSupabase().rpc("apply_payment", {
    p_ref: ref,
    p_amount_kobo: tx.amount,
    p_channel: tx.channel ?? null,
    p_paid_at: tx.paid_at ?? null,
    p_reference: tx.reference,
  });
  if (error) throw new PaymentError(`apply_payment failed: ${error.message}`, error.code);
  revalidateTag(CATALOG_TAG); // units were taken out of stock
  if (before?.status === "pending_payment") emailPaymentConfirmed(ref);
  return toShopperStatus(String(data));
}
