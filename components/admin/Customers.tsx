"use client";
import { AdminLink as Link } from "./AdminLink";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Mail, Phone, MapPin } from "lucide-react";
import { countsAsSale, type AdminCustomer, type AdminOrder } from "@/lib/admin/shared";
import { useAdminData } from "./AdminData";
import { naira, cn } from "@/lib/format";
import { PageTitle } from "./AdminShell";
import { SearchInput, SidePanel, StatusBadge, StatTile, shortDate } from "./ui";

type Sort = "spent" | "orders" | "recent";
const PAGE = 15;

export function Customers() {
  const demo = useAdminData();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("spent");
  const [page, setPage] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);

  const stats = useMemo(
    () =>
      demo.customers.map((c) => {
        const orders = demo.orders.filter((o) => o.customerId === c.id);
        const paid = orders.filter(countsAsSale);
        return { c, orders, count: paid.length, spent: paid.reduce((s, o) => s + o.total, 0), last: orders[0]?.createdAt ?? "" };
      }),
    [demo]
  );

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return stats
      .filter((s) => !term || s.c.name.toLowerCase().includes(term) || s.c.email.includes(term) || s.c.city.toLowerCase().includes(term))
      .sort((a, b) => (sort === "spent" ? b.spent - a.spent : sort === "orders" ? b.count - a.count : b.last.localeCompare(a.last)));
  }, [stats, q, sort]);

  const repeat = stats.filter((s) => s.count > 1).length;
  const withOrders = stats.filter((s) => s.count > 0);
  const avgValue = withOrders.length ? withOrders.reduce((x, s) => x + s.spent, 0) / withOrders.length : 0;
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const rows = list.slice(page * PAGE, page * PAGE + PAGE);
  const current = stats.find((s) => s.c.id === openId);

  return (
    <>
      <PageTitle title="Customers" subtitle={demo.mode === "demo" ? "Everyone who has ordered in the last 6 months · fictional demo customers" : "Everyone who has placed an order"} />

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatTile label="Customers" value={stats.length.toLocaleString("en-NG")} />
        <StatTile label="Ordered more than once" value={`${Math.round((repeat / Math.max(1, withOrders.length)) * 100)}%`} />
        <StatTile label="Average spend per customer" value={naira(Math.round(avgValue))} />
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput value={q} onChange={(v) => { setQ(v); setPage(0); }} placeholder="Search by name, email or city" />
        <label className="flex items-center gap-2 text-[12px] text-clay">
          Sort by
          <select value={sort} onChange={(e) => { setSort(e.target.value as Sort); setPage(0); }} className="field h-10 w-auto pr-8 text-[16px] sm:text-[13px]">
            <option value="spent">Total spent</option>
            <option value="orders">Number of orders</option>
            <option value="recent">Most recent order</option>
          </select>
        </label>
      </div>

      <div className="border border-espresso/10 bg-cream">
        <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_80px_120px_110px] gap-4 border-b border-espresso/10 px-5 py-3 text-[11px] tracking-[0.14em] text-clay uppercase md:grid">
          <span>Customer</span><span>Location</span><span className="text-right">Orders</span><span>Last order</span><span className="text-right">Spent</span>
        </div>
        {rows.length ? (
          <ul className="divide-y divide-espresso/10">
            {rows.map((s) => (
              <li key={s.c.id}>
                <button onClick={() => setOpenId(s.c.id)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 px-4 py-3.5 text-left text-[13px] transition-colors hover:bg-espresso/[0.03] sm:px-5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_80px_120px_110px] md:items-center">
                  <span className="min-w-0">
                    <span className="block truncate text-espresso">{s.c.name}</span>
                    <span className="hidden truncate text-[12px] text-clay md:block">{s.c.email}</span>
                  </span>
                  <span className="text-right text-espresso tabular-nums md:order-last">{naira(s.spent)}</span>
                  <span className="truncate text-clay">{s.c.city}, {s.c.state}</span>
                  <span className="text-right text-clay tabular-nums">{s.count} {s.count === 1 ? "order" : "orders"}<span className="md:hidden"> · {s.last ? shortDate(s.last) : "—"}</span></span>
                  <span className="hidden text-clay tabular-nums md:block">{s.last ? shortDate(s.last) : "—"}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-14 text-center text-[14px] text-clay">No customers match.</p>
        )}
      </div>

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-[13px] text-clay">
          <span className="tabular-nums">{page * PAGE + 1}–{Math.min(list.length, page * PAGE + PAGE)} of {list.length}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} aria-label="Previous page" className="grid h-9 w-9 place-items-center border border-espresso/15 disabled:opacity-30"><ChevronLeft size={16} /></button>
            <button onClick={() => setPage((p) => Math.min(pages - 1, p + 1))} disabled={page >= pages - 1} aria-label="Next page" className="grid h-9 w-9 place-items-center border border-espresso/15 disabled:opacity-30"><ChevronRight size={16} /></button>
          </div>
        </div>
      )}

      <SidePanel open={Boolean(current)} onClose={() => setOpenId(null)} title={current?.c.name ?? "Customer"}>
        {current && <CustomerDetail c={current.c} orders={current.orders} spent={current.spent} count={current.count} />}
      </SidePanel>
    </>
  );
}

function CustomerDetail({ c, orders, spent, count }: { c: AdminCustomer; orders: AdminOrder[]; spent: number; count: number }) {
  return (
    <div className="space-y-8 text-[14px]">
      <ul className="space-y-1.5 text-[13px] text-ink/80">
        <li className="flex items-center gap-2"><Mail size={14} className="text-clay" /> {c.email}</li>
        <li className="flex items-center gap-2"><Phone size={14} className="text-clay" /> {c.phone}</li>
        <li className="flex items-center gap-2"><MapPin size={14} className="text-clay" /> {c.city}, {c.state}</li>
      </ul>
      <dl className="grid grid-cols-3 gap-3 text-[12px]">
        {[["Spent", naira(spent)], ["Orders", String(count)], ["Customer since", c.firstOrderAt ? shortDate(c.firstOrderAt) : "—"]].map(([k, v]) => (
          <div key={k} className="bg-linen p-3">
            <dt className="text-clay">{k}</dt>
            <dd className="mt-1 text-[15px] text-espresso tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <section>
        <h3 className="eyebrow mb-3">Order history</h3>
        <ul className="divide-y divide-espresso/10 border-y border-espresso/10">
          {orders.map((o) => (
            <li key={o.ref}>
              <Link href={`/admin/orders?open=${o.ref}`} className={cn("grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 py-3 text-[13px] hover:bg-espresso/[0.03]")}>
                <span className="text-espresso tabular-nums">{o.ref} <span className="text-clay">· {shortDate(o.createdAt)}</span></span>
                <span className="text-right text-espresso tabular-nums">{naira(o.total)}</span>
                <StatusBadge status={o.status} />
                <span className="text-right text-[12px] text-clay">{((n) => `${n} ${n === 1 ? "item" : "items"}`)(o.lines.reduce((s, l) => s + l.quantity, 0))}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
