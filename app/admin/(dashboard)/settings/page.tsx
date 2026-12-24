import type { Metadata } from "next";
import { CheckCircle2, CircleDashed } from "lucide-react";
import { brand } from "@/lib/catalog";
import { getCategories, getProducts } from "@/lib/commerce";
import { loadCatalog } from "@/lib/supabase/catalog";
import { supabaseEnabled } from "@/lib/supabase/config";
import { SettingsForm } from "@/components/admin/SettingsForm";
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
      <div className="divide-y divide-espresso/10 rounded-lg border border-espresso/15 bg-bone">{children}</div>
    </section>
  );
}

const Status = ({ ok, on, off }: { ok: boolean; on: string; off: string }) => (
  <span className="inline-flex items-center gap-1.5 text-[13px]">
    {ok ? <CheckCircle2 size={15} className="text-[#0aac23]" /> : <CircleDashed size={15} className="text-[#fbb315]" />}
    {ok ? on : off}
  </span>
);

export default async function SettingsPage() {
  await loadCatalog();
  const paystack = Boolean(process.env.PAYSTACK_SECRET_KEY);
  const products = getProducts();
  const categories = getCategories();
  const editable = {
    email: brand.email,
    phone: brand.phone,
    whatsapp: brand.whatsapp,
    instagram: brand.instagram,
    city: brand.city,
    freeShippingThreshold: brand.freeShippingThreshold,
    shipping: JSON.parse(JSON.stringify(brand.shipping)) as typeof brand.shipping,
  };
  return (
    <div className="max-w-2xl">
      <PageTitle
        title="Settings"
        subtitle={supabaseEnabled ? "Contact details and delivery fees shown in the shop and used at checkout." : "How the store is set up today. Edit these in lib/catalog.ts and your environment variables."}
      />

      {supabaseEnabled && <SettingsForm initial={editable} />}

      {!supabaseEnabled && (<>
      <Group title="Delivery">
        {Object.values(brand.shipping).map((z) => (
          <Row key={z.label} label={z.label} hint={z.eta} value={naira(z.fee)} />
        ))}
        <Row label="Free delivery" hint="On orders at or above this amount" value={`From ${naira(brand.freeShippingThreshold)}`} />
      </Group>

      </>)}

      <Group title="Connections">
        <Row label="Supabase" hint={supabaseEnabled ? "Catalogue, orders, customers, messages and sign-ups are stored in your database." : "Demo mode: nothing is stored. Add the Supabase keys to connect a database."} value={<Status ok={supabaseEnabled} on="Connected" off="Not connected" />} />
        <Row label="Paystack" hint={paystack ? "Customers pay by card, transfer or USSD at checkout." : "Checkout runs in demo mode until a secret key is set."} value={<Status ok={paystack} on="Connected" off="Not connected" />} />
      </Group>

      {!supabaseEnabled && (<Group title="Contact">
        <Row label="Email" hint="Placeholder until confirmed" value={brand.email} />
        <Row label="Phone" value={brand.phone || <span className="text-clay">Not set</span>} />
        <Row label="WhatsApp" value={brand.whatsapp || <span className="text-clay">Not set</span>} />
        <Row label="Instagram" hint="Placeholder until confirmed" value={`@${brand.instagram}`} />
      </Group>)}

      <Group title="Catalogue">
        <Row label="Products in the shop" value={products.length} />
        <Row label="Categories" value={categories.length} />
        <Row label="Out of stock in store" value={products.filter((p) => !p.inStock).length} />
      </Group>
    </div>
  );
}
