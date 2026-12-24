"use client";
import { AdminLink as Link } from "./AdminLink";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { countsAsSale, inRange, categoryName, LOW_STOCK, type AdminOrder } from "@/lib/admin/shared";
import { getCategories } from "@/lib/commerce";
import { useAdminData } from "./AdminData";
import { naira } from "@/lib/format";
import { PageTitle } from "./AdminShell";
import { Card, Segmented, StatTile, StatusBadge, StockBadge, shortDate } from "./ui";
import { BarList, RevenueChart, type Point } from "./charts";

type Range = "7" | "30" | "90";
const DAY = 86_400_000;
const label = (t: number, long = false) =>
  new Date(t).toLocaleDateString("en-GB", long ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short", timeZone: "UTC" });

function summarise(orders: AdminOrder[]) {
  const sales = orders.filter(countsAsSale);
  const revenue = sales.reduce((s, o) => s + o.total, 0);
  return { sales, revenue, count: sales.length, aov: sales.length ? revenue / sales.length : 0 };
}
const change = (a: number, b: number) => (b ? (a - b) / b : null);

export function Overview() {
  const demo = useAdminData();
  const { today, getCustomer, mode } = demo;
  const [range, setRange] = useState<Range>("30");
  const n = Number(range);
  const period = `previous ${n} days`;

  const s = useMemo(() => {
    const cur = demo.orders.filter((o) => inRange(o, today, n));
    const prev = demo.orders.filter((o) => inRange(o, today, 2 * n, n));
    const a = summarise(cur);
    const b = summarise(prev);
    const firstIn = (from: number, to: number) =>
      demo.customers.filter((c) => {
        if (!c.firstOrderAt) return false;
        const t = Date.parse(c.firstOrderAt);
        return t >= today - (from - 1) * DAY && t < today + DAY - to * DAY;
      }).length;

    const series: Point[] = Array.from({ length: n }, (_, i) => {
      const day = today - (n - 1 - i) * DAY;
      const os = a.sales.filter((o) => {
        const t = Date.parse(o.createdAt);
        return t >= day && t < day + DAY;
      });
      return { label: label(day, true), tick: label(day), value: os.reduce((x, o) => x + o.total, 0), orders: os.length };
    });

    const byCat = new Map<string, number>();
    const byProduct = new Map<string, { name: string; units: number; revenue: number }>();
    for (const o of a.sales)
      for (const l of o.lines) {
        byCat.set(l.category, (byCat.get(l.category) ?? 0) + l.total);
        const p = byProduct.get(l.productId) ?? { name: l.name, units: 0, revenue: 0 };
        p.units += l.quantity;
        p.revenue += l.total;
        byProduct.set(l.productId, p);
      }
    const cats = [...getCategories().map((c) => c.slug as string), ...(byCat.has("sets") ? ["sets"] : [])]
      .map((slug) => ({ label: categoryName(slug), value: byCat.get(slug) ?? 0 }))
      .sort((x, y) => y.value - x.value);
    const methods = [...new Set(["Card", "Bank transfer", "USSD", ...a.sales.map((o) => o.payment)])].filter((m) => m !== "—");
    const pay = methods.map((m) => {
      const os = a.sales.filter((o) => o.payment === m);
      return { label: m, value: os.length, sub: naira(os.reduce((x, o) => x + o.total, 0)) };
    });
    const lagos = a.sales.filter((o) => o.zone === "lagos").length;
    return {
      a,
      b,
      newCustomers: firstIn(n, 0),
      prevNewCustomers: firstIn(2 * n, n),
      series,
      cats,
      pay,
      lagosShare: a.count ? lagos / a.count : 0,
      top: [...byProduct.values()].sort((x, y) => y.revenue - x.revenue).slice(0, 5),
      toShip: demo.orders.filter((o) => o.status === "processing").length,
      awaiting: demo.orders.filter((o) => o.status === "pending_payment").length,
    };
  }, [n, demo, today]);

  const low = demo.stock.filter((r) => r.stock < LOW_STOCK).sort((x, y) => x.stock - y.stock).slice(0, 5);

  return (
    <>
      <PageTitle
        title="Good to see you."
        subtitle={`Store performance for the last ${n} days.${mode === "demo" ? " All figures are demo data." : ""}`}
        actions={
          <Segmented
            label="Date range"
            value={range}
            onChange={setRange}
            options={[{ value: "7", label: "7 days" }, { value: "30", label: "30 days" }, { value: "90", label: "90 days" }]}
          />
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatTile label="Revenue" value={naira(s.a.revenue)} delta={change(s.a.revenue, s.b.revenue)} period={period} />
        <StatTile label="Orders" value={s.a.count.toLocaleString("en-NG")} delta={change(s.a.count, s.b.count)} period={period} />
        <StatTile label="Average order" value={naira(Math.round(s.a.aov))} delta={change(s.a.aov, s.b.aov)} period={period} />
        <StatTile label="New customers" value={String(s.newCustomers)} delta={change(s.newCustomers, s.prevNewCustomers)} period={period} />
      </div>

      {(s.toShip > 0 || s.awaiting > 0) && (
        <Link href="/admin/orders?status=processing" className="group mt-4 flex items-center justify-between gap-4 rounded-lg border border-gold/25 bg-gold/[0.06] px-5 py-4 text-[14px] transition-colors hover:bg-gold/[0.1]">
          <span>
            <strong className="font-medium text-espresso">{s.toShip} {s.toShip === 1 ? "order" : "orders"} to pack and ship</strong>
            {s.awaiting > 0 && <span className="text-clay"> · {s.awaiting} awaiting payment</span>}
          </span>
          <ArrowRight size={16} className="shrink-0 text-sand transition-transform group-hover:translate-x-1" />
        </Link>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card title="Revenue" subtitle="Paid orders per day, including delivery">
          <RevenueChart data={s.series} />
        </Card>
        <Card title="Sales by category" subtitle={`Revenue, last ${n} days`} action={<Link href="/admin/products" className="text-[13px] font-medium text-espresso underline underline-offset-4">Products</Link>}>
          <BarList rows={s.cats} />
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title="Best sellers" subtitle="By revenue" className="lg:col-span-1" action={<Link href="/admin/products" className="text-[13px] font-medium text-espresso underline underline-offset-4">View all</Link>}>
          <ol className="divide-y divide-espresso/10">
            {s.top.map((p, i) => (
              <li key={p.name} className="flex items-center gap-3 py-2.5 text-[13px]">
                <span className="w-4 text-clay tabular-nums">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block leading-snug text-espresso">{p.name}</span>
                  <span className="text-clay tabular-nums">{p.units} sold</span>
                </span>
                <span className="w-[88px] text-right text-espresso tabular-nums">{naira(p.revenue)}</span>
              </li>
            ))}
          </ol>
        </Card>
        <Card title="How customers pay" subtitle="Number of orders">
          <BarList rows={s.pay} format={(v) => v.toLocaleString("en-NG")} unit="orders" />
        </Card>
        <Card title="Where orders go" subtitle="Share of orders by delivery zone">
          <BarList
            rows={[
              { label: "Lagos", value: Math.round(s.lagosShare * 1000) / 10 },
              { label: "Outside Lagos", value: Math.round((1 - s.lagosShare) * 1000) / 10 },
            ]}
            format={(v) => `${v}%`}
          />
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card title="Recent orders" action={<Link href="/admin/orders" className="text-[13px] font-medium text-espresso underline underline-offset-4">View all</Link>}>
          {!demo.orders.length && <p className="text-[13px] text-clay">No orders yet. They appear here as soon as someone checks out.</p>}
          <ul className="divide-y divide-espresso/10">
            {demo.orders.slice(0, 6).map((o) => (
              <li key={o.ref}>
                <Link href={`/admin/orders?open=${o.ref}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-3 text-[13px] transition-colors hover:bg-espresso/[0.03] sm:grid-cols-[minmax(0,1fr)_130px_90px]">
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-espresso">{o.recipient?.name || getCustomer(o.customerId)?.name}</span>
                    <span className="block truncate text-clay tabular-nums">{o.ref} · {shortDate(o.createdAt)}</span>
                  </span>
                  <StatusBadge status={o.status} className="order-3 sm:order-none" />
                  <span className="text-right text-espresso tabular-nums">{naira(o.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Running low" subtitle={`Under ${LOW_STOCK} units`} action={<Link href="/admin/products?stock=low" className="text-[13px] font-medium text-espresso underline underline-offset-4">View all</Link>}>
          {low.length ? (
            <ul className="divide-y divide-espresso/10">
              {low.map((r) => (
                <li key={r.product.id + r.variantId} className="flex items-center justify-between gap-3 py-2.5 text-[13px]">
                  <span className="min-w-0 leading-snug text-espresso">{r.product.name} <span className="block text-clay">{r.variant}</span></span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="tabular-nums text-espresso">{r.stock}</span>
                    <StockBadge stock={r.stock} low={LOW_STOCK} />
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-clay">Everything is well stocked.</p>
          )}
        </Card>
      </div>
    </>
  );
}
