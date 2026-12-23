"use client";
import { useMemo, useState, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Mail, Phone, MapPin } from "lucide-react";
import { statusLabel, type AdminOrder as DemoOrder, type OrderStatus } from "@/lib/admin/shared";
import { setOrderStatus } from "@/app/admin/actions";
import { useAdminData } from "./AdminData";
import { useAdminHref } from "./AdminLink";
import { naira, cn } from "@/lib/format";
import { useUI } from "@/lib/ui";
import { PageTitle } from "./AdminShell";
import { SearchInput, SidePanel, StatusBadge, longDate, shortDate } from "./ui";

const FILTERS: { value: "all" | OrderStatus | "closed"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending_payment", label: "Awaiting payment" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "closed", label: "Cancelled & refunded" },
];
const PAGE = 15;
const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  pending_payment: { to: "processing", label: "Mark as paid" },
  processing: { to: "shipped", label: "Mark as shipped" },
  shipped: { to: "delivered", label: "Mark as delivered" },
};

export function Orders() {
  const demo = useAdminData();
  const { getCustomer, mode } = demo;
  const params = useSearchParams();
  const router = useRouter();
  const adminHref = useAdminHref();
  const notify = useUI((s) => s.notify);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>((params.get("status") as OrderStatus) ?? "all");
  const [page, setPage] = useState(0);
  const [overrides, setOverrides] = useState<Record<string, OrderStatus>>({});
  const openRef = params.get("open");
  const statusParam = params.get("status");
  useEffect(() => {
    if (statusParam) { setFilter(statusParam as OrderStatus); setPage(0); }
  }, [statusParam]);

  const status = useCallback((o: DemoOrder) => overrides[o.ref] ?? o.status, [overrides]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return demo.orders.filter((o) => {
      const st = status(o);
      if (filter === "closed" ? !(st === "cancelled" || st === "refunded") : filter !== "all" && st !== filter) return false;
      if (!term) return true;
      const c = getCustomer(o.customerId);
      return o.ref.toLowerCase().includes(term) || (o.recipient?.name ?? c?.name)?.toLowerCase().includes(term) || c?.email.includes(term) || o.city.toLowerCase().includes(term);
    });
  }, [q, filter, status, demo, getCustomer]);

  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const rows = list.slice(page * PAGE, page * PAGE + PAGE);
  const counts = useMemo(() => {
    const m: Record<string, number> = { all: demo.orders.length };
    for (const o of demo.orders) {
      const st = status(o);
      m[st] = (m[st] ?? 0) + 1;
      if (st === "cancelled" || st === "refunded") m.closed = (m.closed ?? 0) + 1;
    }
    return m;
  }, [status, demo]);

  const open = (ref: string | null) => {
    const sp = new URLSearchParams(params.toString());
    if (ref) sp.set("open", ref);
    else sp.delete("open");
    router.replace(adminHref(`/admin/orders${sp.toString() ? `?${sp}` : ""}`), { scroll: false });
  };
  const current = openRef ? demo.orders.find((o) => o.ref === openRef) : undefined;

  return (
    <>
      <PageTitle title="Orders" subtitle={mode === "demo" ? `${demo.orders.length.toLocaleString("en-NG")} orders in the last 6 months · demo data` : `${demo.orders.length.toLocaleString("en-NG")} ${demo.orders.length === 1 ? "order" : "orders"}`} />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput value={q} onChange={(v) => { setQ(v); setPage(0); }} placeholder="Search by order, name, email or city" />
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => { setFilter(f.value); setPage(0); }}
              aria-pressed={filter === f.value}
              className={cn(
                "shrink-0 border px-3 py-1.5 text-[12px] transition-colors",
                filter === f.value ? "border-espresso bg-espresso text-night" : "border-espresso/15 text-clay hover:border-espresso/40 hover:text-espresso"
              )}
            >
              {f.label} <span className="tabular-nums opacity-70">{counts[f.value] ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="border border-espresso/10 bg-cream">
        {/* Header (desktop) */}
        <div className="hidden grid-cols-[minmax(0,150px)_minmax(0,1.4fr)_minmax(0,1fr)_76px_130px_100px] gap-4 border-b border-espresso/10 px-5 py-3 text-[11px] tracking-[0.14em] text-clay uppercase md:grid">
          <span>Order</span><span>Customer</span><span>Delivery</span><span>Date</span><span>Status</span><span className="text-right">Total</span>
        </div>
        {rows.length ? (
          <ul className="divide-y divide-espresso/10">
            {rows.map((o) => {
              const c = getCustomer(o.customerId);
              return (
                <li key={o.ref}>
                  <button onClick={() => open(o.ref)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 px-4 py-3.5 text-left text-[13px] transition-colors hover:bg-espresso/[0.03] sm:px-5 md:grid-cols-[minmax(0,150px)_minmax(0,1.4fr)_minmax(0,1fr)_76px_130px_100px] md:items-center">
                    <span className="break-all text-espresso tabular-nums">{o.ref}</span>
                    <span className="text-right text-espresso tabular-nums md:order-last">{naira(o.total)}</span>
                    <span className="truncate text-ink">{o.recipient?.name || c?.name}</span>
                    <span className="text-right md:hidden"><StatusBadge status={status(o)} /></span>
                    <span className="hidden truncate text-clay md:block">{o.city}, {o.state}</span>
                    <span className="text-clay tabular-nums">{shortDate(o.createdAt)}<span className="md:hidden"> · {((n) => `${n} ${n === 1 ? "item" : "items"}`)(o.lines.reduce((s, l) => s + l.quantity, 0))}</span></span>
                    <span className="hidden md:block"><StatusBadge status={status(o)} /></span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="px-5 py-14 text-center text-[14px] text-clay">No orders match. Try a different search or filter.</p>
        )}
      </div>

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-[13px] text-clay">
          <span className="tabular-nums">{page * PAGE + 1}–{Math.min(list.length, page * PAGE + PAGE)} of {list.length}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} aria-label="Previous page" className="grid h-9 w-9 place-items-center border border-espresso/15 disabled:opacity-30">
              <ChevronLeft size={16} />
            </button>
            <button onClick={() => setPage((p) => Math.min(pages - 1, p + 1))} disabled={page >= pages - 1} aria-label="Next page" className="grid h-9 w-9 place-items-center border border-espresso/15 disabled:opacity-30">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      <SidePanel open={Boolean(current)} onClose={() => open(null)} title={current ? `Order ${current.ref}` : "Order"}>
        {current && (
          <OrderDetail
            order={current}
            status={status(current)}
            onStatus={async (to) => {
              const ref = current.ref;
              const before = status(current);
              setOverrides((m) => ({ ...m, [ref]: to }));
              if (mode === "demo") return notify(`${ref} marked as ${statusLabel[to].toLowerCase()} (demo, not saved)`);
              const res = await setOrderStatus(ref, to);
              if (res.ok) {
                notify(`${ref} marked as ${statusLabel[to].toLowerCase()}`);
                router.refresh();
              } else {
                setOverrides((m) => ({ ...m, [ref]: before }));
                notify(`Couldn't update ${ref}: ${res.error}`);
              }
            }}
          />
        )}
      </SidePanel>
    </>
  );
}

function OrderDetail({ order, status, onStatus }: { order: DemoOrder; status: OrderStatus; onStatus: (s: OrderStatus) => void }) {
  const { getCustomer } = useAdminData();
  const c = getCustomer(order.customerId);
  const next = NEXT[status];
  const steps: OrderStatus[] = ["pending_payment", "processing", "shipped", "delivered"];
  const reached = steps.indexOf(status);
  const cancellable = status === "processing" || status === "pending_payment";
  const refundable = status === "processing" || status === "shipped" || status === "delivered";
  const close = (to: "cancelled" | "refunded") => {
    const what =
      to === "cancelled"
        ? `Cancel order ${order.ref}?`
        : `Mark order ${order.ref} as refunded? This only updates the order: send the money back from Paystack or your bank.`;
    if (window.confirm(`${what}${status === "pending_payment" ? "" : " Its items go back into stock."} This can't be undone here.`)) onStatus(to);
  };
  return (
    <div className="space-y-8 text-[14px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusBadge status={status} className="text-[13px]" />
        <span className="text-[12px] text-clay">{longDate(order.createdAt)}</span>
      </div>

      {reached >= 0 && (
        <ol className="grid grid-cols-4 gap-1" aria-label="Order progress">
          {steps.map((s, i) => (
            <li key={s} className="text-[11px] text-clay">
              <span className={cn("mb-2 block h-1", i <= reached ? "bg-series" : "bg-espresso/10")} />
              <span className={i <= reached ? "text-ink" : undefined}>{statusLabel[s]}</span>
            </li>
          ))}
        </ol>
      )}

      {(next || cancellable || refundable) && (
        <div className="flex flex-wrap gap-2">
          {next && <button onClick={() => onStatus(next.to)} className="btn-primary h-10 px-5 text-[12px]">{next.label}</button>}
          {cancellable && <button onClick={() => close("cancelled")} className="btn-ghost h-10 px-5 text-[12px]">Cancel order</button>}
          {refundable && <button onClick={() => close("refunded")} className="btn-ghost h-10 px-5 text-[12px]">Mark as refunded</button>}
        </div>
      )}

      <section>
        <h3 className="eyebrow mb-3">Items</h3>
        <ul className="divide-y divide-espresso/10 border-y border-espresso/10">
          {order.lines.map((l, i) => (
            <li key={`${l.productId}:${l.variantId ?? i}`} className="flex justify-between gap-4 py-3">
              <span className="min-w-0">
                <span className="block truncate text-ink">{l.name}</span>
                <span className="text-[12px] text-clay">{l.variant} · {l.quantity} × {naira(l.unitPrice)}</span>
              </span>
              <span className="shrink-0 text-espresso tabular-nums">{naira(l.total)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1.5 text-[13px] tabular-nums">
          <div className="flex justify-between"><dt className="text-clay">Subtotal</dt><dd>{naira(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-clay">Delivery</dt><dd>{order.shipping ? naira(order.shipping) : "Free"}</dd></div>
          <div className="flex justify-between text-[15px] text-espresso"><dt>Total</dt><dd>{naira(order.total)}</dd></div>
          <div className="flex justify-between"><dt className="text-clay">Paid by</dt><dd>{order.payment}</dd></div>
        </dl>
      </section>

      {c && (
        <section>
          <h3 className="eyebrow mb-3">Customer</h3>
          <p className="text-espresso">{order.recipient?.name || c.name}</p>
          <ul className="mt-2 space-y-1.5 text-[13px] text-ink/80">
            <li className="flex items-center gap-2"><Mail size={14} className="text-clay" /> {c.email}</li>
            <li className="flex items-center gap-2"><Phone size={14} className="text-clay" /> {order.recipient?.phone || c.phone}</li>
            <li className="flex items-start gap-2"><MapPin size={14} className="mt-0.5 shrink-0 text-clay" /> {order.address}, {order.city}, {order.state}</li>
          </ul>
          {order.notes && <p className="mt-3 border-l-2 border-gold/40 pl-3 text-[13px] text-ink/80">{order.notes}</p>}
        </section>
      )}
    </div>
  );
}
