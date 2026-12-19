import { NextResponse } from "next/server";
import { paystackEnabled, verifyTransaction } from "@/lib/paystack";

/** Checks a payment directly with Paystack (no order database in demo mode). */
export async function POST(req: Request) {
  const { ref, total } = await req.json().catch(() => ({}));
  if (typeof ref !== "string") return NextResponse.json({ error: "Missing order reference." }, { status: 400 });
  if (!paystackEnabled()) return NextResponse.json({ status: "pending_payment" });
  try {
    const tx = await verifyTransaction(ref);
    const amountOk = typeof total !== "number" || tx.amount === Math.round(total * 100);
    const status = tx.status === "success" && tx.currency === "NGN" && amountOk ? "paid" : tx.status === "failed" ? "failed" : "pending_payment";
    return NextResponse.json({ status });
  } catch (e) {
    console.error("[paystack/verify]", e);
    return NextResponse.json({ error: "We couldn't confirm the payment just now." }, { status: 502 });
  }
}
