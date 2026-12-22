import "server-only";
import { randomBytes } from "crypto";
import { brand } from "./catalog";
import { resolveLines } from "./cart-core";
import { supabaseEnabled } from "./supabase/config";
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
    ref: `SBA-${Date.now().toString(36).toUpperCase()}-${randomBytes(4).toString("hex").toUpperCase()}`,
    createdAt: new Date().toISOString(),
    status: "pending_payment",
    customer,
    zone,
    lines: q.items.map((i) => ({ name: i.product.name, variant: i.variant.label, quantity: i.quantity, unitPrice: i.variant.price, total: i.total })),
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
        name: i.product.name,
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
    ...(data.paystack_reference ? { paystack: { reference: data.paystack_reference, channel: data.payment_method ?? undefined, paidAt: data.paid_at ?? undefined } } : {}),
  };
}

/**
 * Marks an order paid after Paystack confirmed the charge. The database checks the amount
 * against the saved total and takes the units out of stock, once.
 */
export async function recordPayment(tx: { reference: string; amount: number; channel?: string; paid_at?: string }, ref = tx.reference) {
  if (!supabaseEnabled) return null;
  const { data, error } = await serviceSupabase().rpc("apply_payment", {
    p_ref: ref,
    p_amount_kobo: tx.amount,
    p_channel: tx.channel ?? null,
    p_paid_at: tx.paid_at ?? null,
    p_reference: tx.reference,
  });
  if (error) throw new Error(`apply_payment failed: ${error.message}`);
  return toShopperStatus(String(data));
}
