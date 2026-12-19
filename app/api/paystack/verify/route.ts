import { NextResponse } from "next/server";
import { getOrder, updateOrder } from "@/lib/orders";
import { paystackEnabled, verifyTransaction } from "@/lib/paystack";

export async function POST(req: Request) {
  const { ref } = await req.json().catch(() => ({}));
  const order = typeof ref === "string" ? await getOrder(ref) : undefined;
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.status === "paid" || !paystackEnabled()) return NextResponse.json({ status: order.status });
  try {
    const tx = await verifyTransaction(order.paystack?.reference ?? order.ref);
    const ok = tx.status === "success" && tx.currency === "NGN" && tx.amount === Math.round(order.total * 100);
    const updated = await updateOrder(order.ref, {
      status: ok ? "paid" : tx.status === "failed" ? "failed" : order.status,
      paystack: { reference: tx.reference, channel: tx.channel, paidAt: tx.paid_at },
    });
    return NextResponse.json({ status: updated?.status });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Verification failed" }, { status: 502 });
  }
}
