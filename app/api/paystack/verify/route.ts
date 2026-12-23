import { NextResponse } from "next/server";
import { paystackEnabled, verifyTransaction } from "@/lib/paystack";
import { getOrder, recordPayment } from "@/lib/orders";
import { supabaseEnabled } from "@/lib/supabase/config";

/**
 * Checks a payment with Paystack. With Supabase connected, the amount is checked against the
 * saved order (not the browser's figure) and a successful payment is recorded on the order.
 */
export async function POST(req: Request) {
  const { ref, total } = (await req.json().catch(() => null)) ?? {};
  if (typeof ref !== "string" || ref.length > 80) return NextResponse.json({ error: "Missing order reference." }, { status: 400 });
  try {
    const saved = supabaseEnabled ? await getOrder(ref) : null;
    if (supabaseEnabled && !saved) return NextResponse.json({ error: "We couldn't find that order." }, { status: 404 });
    if (saved && saved.status !== "pending_payment") return NextResponse.json({ status: saved.status });
    if (!paystackEnabled()) return NextResponse.json({ status: "pending_payment" });

    const tx = await verifyTransaction(saved?.paystack?.reference ?? ref);
    const expected = saved ? saved.total : typeof total === "number" ? total : null;
    const amountOk = expected === null || tx.amount === Math.round(expected * 100);
    if (tx.status === "success" && tx.currency === "NGN" && amountOk) {
      const status = saved ? await recordPayment(tx, saved.ref) : "paid";
      return NextResponse.json({ status });
    }
    return NextResponse.json({ status: tx.status === "failed" ? "failed" : "pending_payment" });
  } catch (e) {
    console.error("[paystack/verify]", e);
    return NextResponse.json({ error: "We couldn't confirm the payment just now." }, { status: 502 });
  }
}
