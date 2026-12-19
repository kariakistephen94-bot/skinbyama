import type { Metadata } from "next";
import { CheckCircle2, CircleDashed } from "lucide-react";
import { brand, categories, products } from "@/lib/catalog";
import { naira } from "@/lib/format";
import { PageTitle } from "@/components/admin/AdminShell";

export const metadata: Metadata = { title: "Settings" };

function Row({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="flex items-start justify-between gap-6 px-5 py-4">
      <div className="min-w-0">
        <p className="text-[14px] text-ink">{label}</p>
        {hint && <p className="mt-0.5 text-[12px] text-clay">{hint}</p>}
      </div>
      <div className="shrink-0 text-right text-[14px] text-espresso">{value}</div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <h2 className="eyebrow mb-3 px-1">{title}</h2>
      <div className="divide-y divide-espresso/10 border border-espresso/10 bg-cream">{children}</div>
    </section>
  );
}

const Status = ({ ok, on, off }: { ok: boolean; on: string; off: string }) => (
  <span className="inline-flex items-center gap-1.5 text-[13px]">
    {ok ? <CheckCircle2 size={15} className="text-[#0aac23]" /> : <CircleDashed size={15} className="text-[#fbb315]" />}
    {ok ? on : off}
  </span>
);

export default function SettingsPage() {
  const paystack = Boolean(process.env.PAYSTACK_SECRET_KEY);
  return (
    <div className="max-w-2xl">
      <PageTitle title="Settings" subtitle="How the store is set up today. Edit these in lib/catalog.ts and your environment variables." />

      <Group title="Delivery">
        {Object.values(brand.shipping).map((z) => (
          <Row key={z.label} label={z.label} hint={z.eta} value={naira(z.fee)} />
        ))}
        <Row label="Free delivery" hint="On orders at or above this amount" value={`From ${naira(brand.freeShippingThreshold)}`} />
      </Group>

      <Group title="Payments">
        <Row label="Paystack" hint={paystack ? "Customers pay by card, transfer or USSD at checkout." : "Checkout runs in demo mode until a secret key is set."} value={<Status ok={paystack} on="Connected" off="Not connected" />} />
      </Group>

      <Group title="Contact">
        <Row label="Email" hint="Placeholder until confirmed" value={brand.email} />
        <Row label="Phone" value={brand.phone || <span className="text-clay">Not set</span>} />
        <Row label="WhatsApp" value={brand.whatsapp || <span className="text-clay">Not set</span>} />
        <Row label="Instagram" hint="Placeholder until confirmed" value={`@${brand.instagram}`} />
      </Group>

      <Group title="Catalogue">
        <Row label="Products" value={products.length} />
        <Row label="Categories" value={categories.length} />
        <Row label="Out of stock in store" value={products.filter((p) => !p.inStock).length} />
      </Group>
    </div>
  );
}
