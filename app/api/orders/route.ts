import { after, NextResponse } from "next/server";
import { siteUrl } from "@/lib/hosts";
import { sendOrderReceived } from "@/lib/email";
import { attachPaystackReference, createOrder, OrderError, type Zone } from "@/lib/orders";
import { brand } from "@/lib/catalog";
import { initializeTransaction, paystackEnabled } from "@/lib/paystack";
import { loadCatalog } from "@/lib/supabase/catalog";
import { isEmail, str } from "@/lib/validate";
import type { CartLine } from "@/lib/types";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "We couldn't read that request. Please refresh the page and try again." }, { status: 400 });

  const lines: CartLine[] = Array.isArray(body.lines)
    ? body.lines
        .filter((l: CartLine) => typeof l?.productId === "string" && typeof l?.variantId === "string")
        .map((l: CartLine) => ({ productId: l.productId, variantId: l.variantId, quantity: Math.max(1, Math.min(20, Math.floor(Number(l.quantity) || 1))) }))
    : [];
  const zone: Zone = body.zone === "outside" ? "outside" : "lagos";
  const c = body.customer ?? {};
  const customer = {
    email: str(c.email, 200),
    phone: str(c.phone, 30),
    firstName: str(c.firstName, 80),
    lastName: str(c.lastName, 80),
    address: str(c.address, 300),
    city: str(c.city, 80),
    state: str(c.state, 80),
    notes: str(c.notes, 500),
  };
  const missing = (["phone", "firstName", "lastName", "address", "city", "state"] as const).filter((k) => !customer[k]);
  if (!isEmail(customer.email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (missing.length) return NextResponse.json({ error: "Please complete all required delivery details.", fields: missing }, { status: 400 });

  try {
    // Price the bag from the live catalogue (prices, delivery fees), never from the browser.
    await loadCatalog();
    const order = await createOrder(lines, zone, customer);
    const origin = siteUrl || new URL(req.url).origin;
    if (paystackEnabled()) {
      const tx = await initializeTransaction({
        email: customer.email,
        amountNaira: order.total,
        reference: order.ref,
        callbackUrl: `${origin}/order/${order.ref}`,
        metadata: { order_ref: order.ref, phone: customer.phone },
      });
      await attachPaystackReference(order.ref, tx.reference);
      return NextResponse.json({ ref: order.ref, order: { ...order, paystack: { reference: tx.reference } }, paymentUrl: tx.authorization_url });
    }
    // With Paystack on, shoppers are emailed once they have paid, so abandoned payments send nothing.
    after(() => sendOrderReceived(order));
    return NextResponse.json({ ref: order.ref, order, paymentUrl: null });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error("[orders] failed to place order:", e);
    return NextResponse.json(
      { error: `Something went wrong on our side and your order wasn't placed. Nothing has been charged. Please try again in a moment, or email us at ${brand.email}.` },
      { status: 500 }
    );
  }
}
