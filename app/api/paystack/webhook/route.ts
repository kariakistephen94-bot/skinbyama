import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { PaymentError, recordPayment } from "@/lib/orders";
import { supabaseEnabled } from "@/lib/supabase/config";

/**
 * Paystack webhook: records payments even when the shopper closes the tab before returning.
 * Set the URL to https://<your-site>/api/paystack/webhook in the Paystack dashboard.
 * Requests are authenticated with the x-paystack-signature HMAC (SHA-512 of the body with your secret key).
 */
export async function POST(req: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "Payments are not enabled." }, { status: 404 });

  const raw = await req.text();
  const given = req.headers.get("x-paystack-signature") ?? "";
  const expected = createHmac("sha512", secret).update(raw).digest("hex");
  if (given.length !== expected.length || !timingSafeEqual(Buffer.from(given), Buffer.from(expected)))
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });

  const event = JSON.parse(raw) as { event: string; data: { reference: string; amount: number; currency: string; channel?: string; paid_at?: string; status: string; metadata?: { order_ref?: string } } };
  if (event.event !== "charge.success" || !supabaseEnabled) return NextResponse.json({ ok: true });
  if (event.data.currency !== "NGN" || event.data.status !== "success") return NextResponse.json({ ok: true });
  try {
    await recordPayment(event.data, event.data.metadata?.order_ref ?? event.data.reference);
  } catch (e) {
    console.error("[paystack/webhook]", e);
    // Unknown order or wrong amount: acknowledge so Paystack stops retrying, and leave it for review.
    // Anything else (e.g. the database is briefly down): fail, so Paystack sends the payment again.
    if (!(e instanceof PaymentError && e.rejected)) return NextResponse.json({ error: "Please retry." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
