"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import type { Brand } from "@/lib/catalog-store";
import { useUI } from "@/lib/ui";
import { saveStoreSettings } from "@/app/admin/actions";

type Editable = Pick<Brand, "email" | "phone" | "whatsapp" | "instagram" | "city" | "freeShippingThreshold" | "shipping">;

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block px-5 py-4">
      <span className="mb-1.5 block text-[13px] text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[12px] text-clay">{hint}</span>}
    </label>
  );
}

const digits = (v: string) => v.replace(/[^\d]/g, "");

export function SettingsForm({ initial }: { initial: Editable }) {
  const [s, setS] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const notify = useUI((x) => x.notify);
  const router = useRouter();
  const zone = (z: keyof Editable["shipping"], k: "fee" | "eta" | "label", v: string) =>
    setS((x) => ({ ...x, shipping: { ...x.shipping, [z]: { ...x.shipping[z], [k]: k === "fee" ? Number(digits(v)) : v } } }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await saveStoreSettings(s);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    notify("Settings saved. The shop is updated.");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="mb-6 space-y-6">
      <section>
        <h2 className="eyebrow mb-3 px-1">Delivery</h2>
        <div className="divide-y divide-espresso/10 rounded-lg border border-espresso/15 bg-bone">
          {(Object.keys(s.shipping) as (keyof Editable["shipping"])[]).map((z) => (
            <div key={z} className="grid grid-cols-1 sm:grid-cols-3">
              <Field label="Zone name">
                <input value={s.shipping[z].label} onChange={(e) => zone(z, "label", e.target.value)} className="field h-11" maxLength={40} />
              </Field>
              <Field label="Fee (₦)">
                <input value={String(s.shipping[z].fee)} onChange={(e) => zone(z, "fee", e.target.value)} inputMode="numeric" className="field h-11 tabular-nums" />
              </Field>
              <Field label="Delivery time">
                <input value={s.shipping[z].eta} onChange={(e) => zone(z, "eta", e.target.value)} className="field h-11" maxLength={60} />
              </Field>
            </div>
          ))}
          <Field label="Free delivery from (₦)" hint="Orders at or above this amount ship free. 0 makes delivery free on every order.">
            <input value={String(s.freeShippingThreshold)} onChange={(e) => setS({ ...s, freeShippingThreshold: Number(digits(e.target.value)) })} inputMode="numeric" className="field h-11 tabular-nums sm:max-w-[200px]" />
          </Field>
        </div>
      </section>

      <section>
        <h2 className="eyebrow mb-3 px-1">Contact</h2>
        <div className="divide-y divide-espresso/10 rounded-lg border border-espresso/15 bg-bone">
          <Field label="Email" hint="Shown in the shop and in checkout error messages.">
            <input type="email" value={s.email} onChange={(e) => setS({ ...s, email: e.target.value })} className="field h-11" />
          </Field>
          <Field label="Phone" hint="Leave empty to hide it.">
            <input value={s.phone} onChange={(e) => setS({ ...s, phone: e.target.value })} className="field h-11" />
          </Field>
          <Field label="WhatsApp number" hint="International format without + or spaces, e.g. 2348012345678. Leave empty to hide it.">
            <input value={s.whatsapp} onChange={(e) => setS({ ...s, whatsapp: digits(e.target.value) })} inputMode="numeric" className="field h-11" />
          </Field>
          <Field label="Instagram handle">
            <input value={s.instagram} onChange={(e) => setS({ ...s, instagram: e.target.value.replace(/^@/, "") })} className="field h-11" />
          </Field>
          <Field label="Based in">
            <input value={s.city} onChange={(e) => setS({ ...s, city: e.target.value })} className="field h-11" />
          </Field>
        </div>
      </section>

      {error && <p role="alert" className="text-[14px] text-danger">{error}</p>}
      <button type="submit" disabled={busy} className="btn-primary h-12 gap-2 px-8 text-[12px]">
        {busy && <Loader2 size={15} className="animate-spin" />} Save settings
      </button>
    </form>
  );
}
