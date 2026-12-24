"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, Lock, Loader2 } from "lucide-react";
import { useCart, useCartSummary } from "@/lib/cart";
import { brand } from "@/lib/catalog";
import { getCategory } from "@/lib/commerce";
import { cn, naira } from "@/lib/format";
import { ProductThumb } from "@/components/product/ProductCard";
import { QuantityStepper } from "@/components/product/PurchaseControls";

const states = ["Lagos","Abia","Abuja (FCT)","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"];

export function Checkout({ paymentsEnabled }: { paymentsEnabled: boolean }) {
  const router = useRouter();
  const { items, subtotal } = useCartSummary();
  const { lines, setQty } = useCart();
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState({ email: "", phone: "", firstName: "", lastName: "", address: "", city: "", state: "Lagos", notes: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => setMounted(true), []);

  const zone = form.state === "Lagos" ? "lagos" : "outside";
  const shipping = subtotal >= brand.freeShippingThreshold ? 0 : brand.shipping[zone].fee;
  const total = subtotal + shipping;
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines, zone, customer: form }),
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (!res?.ok || !data?.ref) {
      setBusy(false);
      setError(data?.error ?? "We couldn't place your order. Please check your connection and try again.");
      return;
    }
    // Demo mode: keep the order in this browser tab only, so the confirmation page can show it.
    try {
      sessionStorage.setItem(`sba-order:${data.ref}`, JSON.stringify(data.order));
    } catch {}
    if (data.paymentUrl) {
      window.location.href = data.paymentUrl; // Paystack hosted checkout
      return;
    }
    router.push(`/order/${data.ref}`); // the bag is emptied on the confirmation page
  }

  if (!mounted) return <div className="container-x min-h-[60vh] py-20" />;

  if (!items.length)
    return (
      <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <h1 className="display text-[30px]">Your bag is empty</h1>
        <p className="mt-3 text-[15px] text-clay">Add something to your bag, then come back to check out.</p>
        <Link href="/shop" className="btn-primary mt-8">Continue shopping</Link>
      </div>
    );

  return (
    <div className="container-x py-12 lg:py-16">
      <h1 className="display text-[clamp(2rem,4.4vw,3rem)]">Checkout</h1>
      <form onSubmit={submit} className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
        <div className="space-y-12">
          <Section n="1" title="Contact">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Email" required><input className="field" type="email" autoComplete="email" required value={form.email} onChange={set("email")} /></Field>
              <Field label="Phone" required><input className="field" type="tel" autoComplete="tel" required value={form.phone} onChange={set("phone")} placeholder="080…" /></Field>
            </div>
          </Section>
          <Section n="2" title="Delivery">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="First name" required><input className="field" autoComplete="given-name" required value={form.firstName} onChange={set("firstName")} /></Field>
              <Field label="Last name" required><input className="field" autoComplete="family-name" required value={form.lastName} onChange={set("lastName")} /></Field>
              <Field label="Address" required className="sm:col-span-2"><input className="field" autoComplete="street-address" required value={form.address} onChange={set("address")} /></Field>
              <Field label="City / Area" required><input className="field" autoComplete="address-level2" required value={form.city} onChange={set("city")} /></Field>
              <Field label="State" required>
                <select className="field cursor-pointer" value={form.state} onChange={set("state")} autoComplete="address-level1">
                  {states.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Delivery notes (optional)" className="sm:col-span-2"><textarea className="field h-24 py-3" value={form.notes} onChange={set("notes")} placeholder="Landmark, gate code, best time to call…" /></Field>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(["lagos", "outside"] as const).map((z) => (
                <div key={z} className={cn("border p-4 text-[13px] transition-colors", zone === z ? "border-espresso bg-cream" : "border-espresso/10 text-clay")}>
                  <p className="font-medium text-espresso">{brand.shipping[z].label}</p>
                  <p>{brand.shipping[z].eta} · {subtotal >= brand.freeShippingThreshold ? "Free" : naira(brand.shipping[z].fee)}</p>
                </div>
              ))}
            </div>
          </Section>
          <Section n="3" title="Payment">
            {paymentsEnabled ? (
              <p className="text-[14px] leading-relaxed text-ink/75">
                You&apos;ll be taken to Paystack&apos;s secure page to pay by card, bank transfer or USSD. Your order is confirmed as soon as payment succeeds.
              </p>
            ) : (
              <div className="border border-espresso/15 bg-cream p-5 text-[14px] leading-relaxed text-ink/75">
                <p className="font-medium text-espresso">Online payment isn&apos;t switched on yet.</p>
                <p className="mt-1">Place your order and we&apos;ll contact you by phone or email with payment details before dispatch. Nothing is charged now.</p>
              </div>
            )}
          </Section>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-[100px] lg:self-start">
          <div className="bg-cream p-6 lg:p-8">
            <p className="mb-4 text-[18px] font-bold text-espresso">Order summary</p>
            <ul className="divide-y divide-espresso/10">
              {items.map((i) => (
                <li key={`${i.productId}:${i.variantId}`} className="flex gap-4 py-4">
                  <div className="relative grid h-20 w-20 shrink-0 overflow-hidden rounded-md place-items-center" style={{ background: getCategory(i.product.category)?.tone }}>
                    <ProductThumb product={i.product} className="h-[90%] w-auto" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <p className="min-w-0 truncate text-[14px] text-espresso">{i.product.brand && <span className="block truncate text-[13px] font-bold">{i.product.brand}</span>}{i.product.name}</p>
                      <p className="text-[14px]">{naira(i.total)}</p>
                    </div>
                    <p className="text-[12px] text-clay">{i.variant.label}</p>
                    <QuantityStepper value={i.quantity} onChange={(n) => setQty(i.productId, i.variantId, n)} className="mt-2 h-8 w-fit [&_button]:w-8" />
                  </div>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 border-t border-espresso/10 pt-4 text-[14px]">
              <div className="flex justify-between"><dt className="text-clay">Subtotal</dt><dd>{naira(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-clay">Delivery · {brand.shipping[zone].label}</dt><dd>{shipping ? naira(shipping) : "Free"}</dd></div>
              <div className="flex justify-between border-t border-espresso/10 pt-3 text-[17px] text-espresso"><dt>Total</dt><dd className="font-medium">{naira(total)}</dd></div>
            </dl>
            {error && (
              <div role="alert" className="mt-5 flex gap-3 border border-danger/40 bg-danger/[0.07] p-4 text-[13px] leading-relaxed text-ink">
                <AlertCircle size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-danger" />
                <p>{error}</p>
              </div>
            )}
            <button disabled={busy} className="btn-primary mt-6 w-full">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Lock size={14} />}
              {paymentsEnabled ? `Pay ${naira(total)}` : "Place order"}
            </button>
            <p className="mt-3 text-center text-[11px] text-clay">
              By placing your order you agree to our <Link href="/shipping" className="underline underline-offset-2">delivery & returns policy</Link>.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-6 flex items-baseline gap-4">
        <span className="display text-[22px]">{n}. {title}</span>
      </legend>
      {children}
    </fieldset>
  );
}

function Field({ label, required, className, children }: { label: string; required?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[12px] tracking-wide text-clay">
        {label} {required && <span aria-hidden>*</span>}
      </span>
      {children}
    </label>
  );
}
