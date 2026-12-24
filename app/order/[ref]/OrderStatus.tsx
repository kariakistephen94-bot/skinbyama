"use client";
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { useCart } from "@/lib/cart";

export function OrderStatus({ orderRef, total, hasPayment, firstName, initialStatus = "pending_payment", hasReceipt = false }: { orderRef: string; total: number; hasPayment: boolean; firstName: string; initialStatus?: string; hasReceipt?: boolean }) {
  const [status, setStatus] = useState(initialStatus);
  const clear = useCart((s) => s.clear);
  useEffect(() => {
    if (!hasPayment || initialStatus !== "pending_payment") return;
    fetch("/api/paystack/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref: orderRef, total }) })
      .then((r) => r.json())
      .then((d) => d.status && setStatus(d.status))
      .catch(() => undefined);
  }, [orderRef, hasPayment, total, initialStatus]);
  useEffect(() => {
    if (status === "paid") clear();
  }, [status, clear]);

  const copy =
    status === "paid"
      ? { title: `Thank you, ${firstName}.`, body: "Your payment was successful and your order is confirmed. We'll be in touch when it's on its way." }
      : status === "cancelled"
        ? { title: "This order was cancelled.", body: "If you weren't expecting this, contact us and quote the reference above." }
      : status === "failed"
        ? { title: "Payment didn't go through.", body: "Nothing was charged. Please try again from your bag, or contact us and we'll help." }
        : hasPayment
          ? { title: "Confirming your payment…", body: "This usually takes a few seconds." }
          : { title: `Thank you, ${firstName}.`, body: "We've received your order. We'll contact you shortly by phone or email with payment details and delivery timing." };
  return (
    <div aria-live="polite">
      <h1 className="display mt-4 text-[clamp(2rem,4.4vw,3rem)]">{copy.title}</h1>
      <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ink/75">{copy.body}</p>
      {status === "paid" && hasReceipt && (
        <a href={`/order/${orderRef}/receipt`} download className="btn-primary mt-8 inline-flex gap-2">
          <Download size={15} /> Download receipt
        </a>
      )}
    </div>
  );
}
