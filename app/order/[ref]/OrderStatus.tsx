"use client";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";

export function OrderStatus({ orderRef, initial, hasPayment, firstName }: { orderRef: string; initial: string; hasPayment: boolean; firstName: string }) {
  const [status, setStatus] = useState(initial);
  const clear = useCart((s) => s.clear);
  useEffect(() => {
    if (!hasPayment || initial === "paid") return;
    fetch("/api/paystack/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref: orderRef }) })
      .then((r) => r.json())
      .then((d) => d.status && setStatus(d.status))
      .catch(() => undefined);
  }, [orderRef, hasPayment, initial]);
  useEffect(() => {
    if (status === "paid") clear();
  }, [status, clear]);

  const copy =
    status === "paid"
      ? { title: `Thank you, ${firstName}.`, body: "Your payment was successful and your order is confirmed. We'll be in touch when it's on its way." }
      : status === "failed"
        ? { title: "Payment didn't go through.", body: "Your order is saved but unpaid. Please try again from your bag, or contact us and we'll help." }
        : hasPayment
          ? { title: "Confirming your payment…", body: "This usually takes a few seconds. If you closed the payment page, your order is saved and unpaid." }
          : { title: `Thank you, ${firstName}.`, body: "We've received your order. We'll contact you shortly by phone or email with payment details and delivery timing." };
  return (
    <div aria-live="polite">
      <h1 className="display mt-4 text-[clamp(2.8rem,6vw,5rem)]">{copy.title}</h1>
      <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ink/75">{copy.body}</p>
    </div>
  );
}
