import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrder } from "@/lib/orders";
import { naira } from "@/lib/format";
import { OrderStatus } from "./OrderStatus";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ ref: string }> }) {
  const order = await getOrder((await params).ref);
  if (!order) notFound();
  return (
    <div className="container-x max-w-3xl py-20">
      <p className="eyebrow">Order {order.ref}</p>
      <OrderStatus orderRef={order.ref} initial={order.status} hasPayment={Boolean(order.paystack)} firstName={order.customer.firstName} />
      <div className="mt-12 bg-cream p-6 lg:p-8">
        <ul className="divide-y divide-espresso/10 text-[14px]">
          {order.lines.map((l, i) => (
            <li key={i} className="flex justify-between gap-4 py-3">
              <span>{l.quantity} × {l.name} <span className="text-clay">· {l.variant}</span></span>
              <span>{naira(l.total)}</span>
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
