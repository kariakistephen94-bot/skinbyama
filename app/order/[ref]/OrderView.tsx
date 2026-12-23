"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Order } from "@/lib/orders";
import { naira } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { OrderStatus } from "./OrderStatus";

/**
 * With Supabase connected the page receives the saved order (`saved`). In demo mode, or if the
 * database could not be read, the order is read from this browser tab (sessionStorage).
 */
export function OrderView({ orderRef, saved }: { orderRef: string; saved?: Order | null }) {
  const [order, setOrder] = useState<Order | null | undefined>(saved ?? undefined);
  const clear = useCart((s) => s.clear);

  useEffect(() => {
    if (saved) {
      // Order placed without online payment: it's done, so empty the bag.
      if (!saved.paystack) clear();
      return;
    }
    try {
      const raw = sessionStorage.getItem(`sba-order:${orderRef}`);
      const found = raw ? (JSON.parse(raw) as Order) : null;
      setOrder(found);
      // Order placed without online payment: it's done, so empty the bag.
      if (found && !found.paystack) clear();
    } catch {
      setOrder(null);
    }
  }, [orderRef, clear, saved]);

  if (order === undefined) return <div className="container-x min-h-[60vh] py-20" />;

  if (order === null)
    return (
      <div className="container-x max-w-3xl py-24">
        <p className="eyebrow">Order {orderRef}</p>
        <h1 className="display mt-4 text-[clamp(2.6rem,6vw,4.6rem)]">We can&apos;t show this order here.</h1>
        <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ink/75">
          Order details are only shown in the browser that placed the order. If you have a question about it, get in touch and quote the reference above.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/contact" className="btn-primary">Contact us</Link>
          <Link href="/shop" className="btn-ghost">Continue shopping</Link>
        </div>
      </div>
    );

  return (
    <div className="container-x max-w-3xl py-20">
      <p className="eyebrow">Order {order.ref}</p>
      <OrderStatus orderRef={order.ref} total={order.total} hasPayment={Boolean(order.paystack)} firstName={order.customer.firstName} initialStatus={order.status} hasReceipt={Boolean(saved)} />
      <div className="mt-12 bg-cream p-6 lg:p-8">
        <ul className="divide-y divide-espresso/10 text-[14px]">
          {order.lines.map((l, i) => (
            <li key={i} className="flex justify-between gap-4 py-3">
              <span>{l.quantity} × {l.name} <span className="text-clay">· {l.variant}</span></span>
              <span className="shrink-0">{naira(l.total)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-espresso/10 pt-4 text-[14px]">
          <div className="flex justify-between"><dt className="text-clay">Subtotal</dt><dd>{naira(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-clay">Delivery</dt><dd>{order.shipping ? naira(order.shipping) : "Free"}</dd></div>
          <div className="flex justify-between text-[16px] text-espresso"><dt>Total</dt><dd>{naira(order.total)}</dd></div>
        </dl>
        <p className="mt-6 text-[13px] text-clay">
          Delivering to {order.customer.firstName} {order.customer.lastName}, {order.customer.address}, {order.customer.city}, {order.customer.state}.
        </p>
      </div>
      <Link href="/shop" className="btn-ghost mt-10">Continue shopping</Link>
    </div>
  );
}
