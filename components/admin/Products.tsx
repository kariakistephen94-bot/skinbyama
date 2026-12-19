"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ExternalLink, Minus, Plus } from "lucide-react";
import { demo, countsAsSale, inRange, categoryName, LOW_STOCK } from "@/lib/admin/demo";
import { categories } from "@/lib/catalog";
import { naira, cn } from "@/lib/format";
import { PackShot } from "@/components/product/PackShot";
import { PageTitle } from "./AdminShell";
import { SearchInput, StockBadge } from "./ui";

type StockFilter = "all" | "low" | "out";

export function Products() {
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<StockFilter>((params.get("stock") as StockFilter) ?? "all");
  const stockParam = params.get("stock");
  useEffect(() => {
    if (stockParam) setStockFilter(stockParam as StockFilter);
  }, [stockParam]);
  const [levels, setLevels] = useState<Record<string, number>>({});

  const sold30 = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of demo.orders) if (countsAsSale(o) && inRange(o, 30)) for (const l of o.lines) m.set(l.productId, (m.get(l.productId) ?? 0) + l.quantity);
    return m;
  }, []);

  const key = (pid: string, vid: string) => `${pid}:${vid}`;
  const level = (pid: string, vid: string, base: number) => levels[key(pid, vid)] ?? base;

  const grouped = useMemo(() => {
    const term = q.trim().toLowerCase();
    const byProduct = new Map<string, typeof demo.stock>();
    for (const r of demo.stock) {
      if (cat !== "all" && r.product.category !== cat) continue;
      if (term && !r.product.name.toLowerCase().includes(term)) continue;
      byProduct.set(r.product.id, [...(byProduct.get(r.product.id) ?? []), r]);
    }
    return [...byProduct.values()].filter((rows) => {
      if (stockFilter === "all") return true;
      return rows.some((r) => {
        const s = level(r.product.id, r.variantId, r.stock);
        return stockFilter === "out" ? s === 0 : s < LOW_STOCK;
      });
    });
  }, [q, cat, stockFilter, levels]); // eslint-disable-line react-hooks/exhaustive-deps

  const adjust = (pid: string, vid: string, base: number, by: number) =>
    setLevels((m) => ({ ...m, [key(pid, vid)]: Math.max(0, level(pid, vid, base) + by) }));

  return (
    <>
      <PageTitle title="Products" subtitle={`${new Set(demo.stock.map((r) => r.product.id)).size} products from the live catalogue · stock levels are demo data`} />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput value={q} onChange={setQ} placeholder="Search products" />
        <div className="flex flex-wrap gap-2">
          <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category" className="field h-10 w-auto pr-8 text-[16px] sm:text-[13px]">
            <option value="all">All categories</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
          {(["all", "low", "out"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setStockFilter(f)}
              aria-pressed={stockFilter === f}
              className={cn("border px-3 py-1.5 text-[12px] transition-colors", stockFilter === f ? "border-espresso bg-espresso text-night" : "border-espresso/15 text-clay hover:text-espresso")}
            >
              {f === "all" ? "All stock" : f === "low" ? `Under ${LOW_STOCK}` : "Out of stock"}
            </button>
          ))}
        </div>
      </div>

      {grouped.length ? (
        <ul className="grid grid-cols-1 gap-3">
          {grouped.map((rows) => {
            const p = rows[0].product;
            return (
              <li key={p.id} className="grid grid-cols-1 gap-4 border border-espresso/10 bg-cream p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:items-center">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="h-16 w-14 shrink-0 overflow-hidden" style={{ background: "var(--color-linen)" }}>
                    <PackShot form={p.form} color={p.color} accent={p.accent} label={p.name} className="h-full w-full" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] text-espresso">{p.name}</p>
                    <p className="mt-0.5 text-[12px] text-clay">
                      {categoryName(p.category)} · {sold30.get(p.id) ?? 0} sold in 30 days
                    </p>
                    <Link href={`/product/${p.slug}`} className="mt-1 inline-flex items-center gap-1 text-[11px] text-clay hover:text-espresso">
                      View in store <ExternalLink size={11} />
                    </Link>
                  </div>
                </div>
                <ul className="divide-y divide-espresso/10 border-t border-espresso/10 md:border-t-0">
                  {rows.map((r) => {
                    const s = level(p.id, r.variantId, r.stock);
                    return (
                      <li key={r.variantId} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-2.5 text-[13px] sm:grid-cols-[minmax(0,1fr)_90px_110px_auto]">
                        <span className="truncate text-ink">{r.variant}</span>
                        <span className="text-right text-espresso tabular-nums sm:text-left">{naira(r.price)}</span>
                        <StockBadge stock={s} low={LOW_STOCK} />
                        <span className="flex items-center justify-end gap-1">
                          <button onClick={() => adjust(p.id, r.variantId, r.stock, -1)} aria-label={`Remove one ${p.name} ${r.variant}`} className="grid h-8 w-8 place-items-center border border-espresso/15 text-clay hover:text-espresso">
                            <Minus size={13} />
                          </button>
                          <span className="w-10 text-center text-espresso tabular-nums" aria-live="polite">{s}</span>
                          <button onClick={() => adjust(p.id, r.variantId, r.stock, 1)} aria-label={`Add one ${p.name} ${r.variant}`} className="grid h-8 w-8 place-items-center border border-espresso/15 text-clay hover:text-espresso">
                            <Plus size={13} />
                          </button>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="border border-espresso/10 bg-cream px-5 py-14 text-center text-[14px] text-clay">No products match.</p>
      )}
      <p className="mt-4 text-[12px] text-clay">Stock changes here are for the demo and reset when the page reloads.</p>
    </>
  );
}
