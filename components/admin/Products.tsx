"use client";
import { storeHref } from "@/lib/hosts";
import { AdminLink as Link, useAdminHref } from "./AdminLink";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EyeOff, ExternalLink, Minus, Pencil, Plus } from "lucide-react";
import { countsAsSale, inRange, categoryName, LOW_STOCK, type StockRow } from "@/lib/admin/shared";
import { useDrafts } from "@/lib/admin/drafts";
import { getCategories } from "@/lib/commerce";
import { useUI } from "@/lib/ui";
import { adjustStock } from "@/app/admin/actions";
import { ProductForm, type ProductFormInitial } from "./ProductForm";
import { useAdminData } from "./AdminData";
import { naira, cn } from "@/lib/format";
import { PackShot } from "@/components/product/PackShot";
import { PageTitle } from "./AdminShell";
import { SearchInput, SidePanel, StockBadge } from "./ui";

type StockFilter = "all" | "low" | "out";

export function Products() {
  const demo = useAdminData();
  const { mode, today } = demo;
  const live = mode === "live";
  const notify = useUI((s) => s.notify);
  const categories = getCategories();
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<StockFilter>((params.get("stock") as StockFilter) ?? "all");
  const stockParam = params.get("stock");
  useEffect(() => {
    if (stockParam) setStockFilter(stockParam as StockFilter);
  }, [stockParam]);
  const [levels, setLevels] = useState<Record<string, number>>({});
  // Live: fresh figures from the server replace local adjustments.
  useEffect(() => {
    if (live) setLevels({});
  }, [live, demo.stock]);
  const router = useRouter();
  const adminHref = useAdminHref();
  const adding = params.get("new") === "1";
  const editId = params.get("edit");
  const setParam = (k: "new" | "edit", v: string | null) => {
    const sp = new URLSearchParams(params.toString());
    sp.delete("new");
    sp.delete("edit");
    if (v) sp.set(k, v);
    router.replace(adminHref(`/admin/products${sp.toString() ? `?${sp}` : ""}`), { scroll: false });
  };
  const setAdding = (on: boolean) => setParam("new", on ? "1" : null);
  const allDrafts = useDrafts((s) => s.drafts);
  const drafts = useMemo(() => (live ? [] : allDrafts), [live, allDrafts]);
  const draftIds = useMemo(() => new Set(drafts.map((d) => d.product.id)), [drafts]);
  const allRows = useMemo<StockRow[]>(
    () => [
      ...drafts.flatMap((d) => d.product.variants.map((v) => ({ product: d.product, variant: v.label, variantId: v.id, price: v.price, stock: d.stock[v.id] ?? 0 }))),
      ...demo.stock.filter((r) => !draftIds.has(r.product.id)),
    ],
    [drafts, draftIds, demo.stock]
  );

  const sold30 = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of demo.orders) if (countsAsSale(o) && inRange(o, today, 30)) for (const l of o.lines) m.set(l.productId, (m.get(l.productId) ?? 0) + l.quantity);
    return m;
  }, [demo.orders, today]);

  const editing = useMemo<ProductFormInitial | undefined>(() => {
    if (!editId) return undefined;
    const rows = allRows.filter((r) => r.product.id === editId);
    if (!rows.length) return undefined;
    return { product: rows[0].product, stock: Object.fromEntries(rows.map((r) => [r.variantId, levels[`${editId}:${r.variantId}`] ?? r.stock])) };
  }, [editId, allRows]); // eslint-disable-line react-hooks/exhaustive-deps

  const key = (pid: string, vid: string) => `${pid}:${vid}`;
  const level = (pid: string, vid: string, base: number) => levels[key(pid, vid)] ?? base;

  const grouped = useMemo(() => {
    const term = q.trim().toLowerCase();
    const byProduct = new Map<string, StockRow[]>();
    for (const r of allRows) {
      if (cat !== "all" && r.product.category !== cat) continue;
      if (term && !`${r.product.brand ?? ""} ${r.product.name}`.toLowerCase().includes(term)) continue;
      byProduct.set(r.product.id, [...(byProduct.get(r.product.id) ?? []), r]);
    }
    return [...byProduct.values()].filter((rows) => {
      if (stockFilter === "all") return true;
      return rows.some((r) => {
        const s = level(r.product.id, r.variantId, r.stock);
        return stockFilter === "out" ? s === 0 : s < LOW_STOCK;
      });
    });
  }, [q, cat, stockFilter, levels, allRows]); // eslint-disable-line react-hooks/exhaustive-deps

  const adjust = async (pid: string, vid: string, base: number, by: number) => {
    const before = level(pid, vid, base);
    setLevels((m) => ({ ...m, [key(pid, vid)]: Math.max(0, before + by) }));
    if (!live) return;
    const res = await adjustStock(pid, vid, by);
    if (res.ok) setLevels((m) => ({ ...m, [key(pid, vid)]: res.data ?? Math.max(0, before + by) }));
    else {
      setLevels((m) => ({ ...m, [key(pid, vid)]: before }));
      notify(`Couldn't update stock: ${res.error}`);
    }
  };

  return (
    <>
      <PageTitle
        title="Products"
        subtitle={
          live
            ? `${new Set(demo.stock.map((r) => r.product.id)).size} products · ${demo.stock.filter((r) => !r.product.published).length ? `${new Set(demo.stock.filter((r) => !r.product.published).map((r) => r.product.id)).size} hidden from the shop · ` : ""}changes save straight away`
            : `${new Set(demo.stock.map((r) => r.product.id)).size} products from the catalogue${drafts.length ? ` · ${drafts.length} added or edited in this demo` : ""} · stock levels are demo data`
        }
        actions={
          <button onClick={() => setAdding(true)} className="btn-primary hidden h-11 gap-2 px-5 text-[12px] lg:inline-flex">
            <Plus size={16} /> Add product
          </button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput value={q} onChange={setQ} placeholder="Search products or brands" />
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
              className={cn("rounded-full border px-3 py-1.5 text-[13px] transition-colors", stockFilter === f ? "border-espresso bg-espresso text-night" : "border-espresso/15 text-clay hover:text-espresso")}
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
              <li key={p.id} className="grid grid-cols-1 gap-4 rounded-lg border border-espresso/15 bg-bone p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:items-center">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden" style={{ background: "var(--color-linen)" }}>
                    {(p.images?.length ?? 0) > 1 && (
                      <span className="absolute bottom-1 right-1 z-10 rounded-full bg-night/85 px-1.5 text-[9.5px] text-ink tabular-nums" aria-label={`${p.images!.length} photos`}>
                        {p.images!.length}
                      </span>
                    )}
                    {p.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <PackShot form={p.form} color={p.color} accent={p.accent} brand={p.brand} label={p.name} className="h-full w-full" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium leading-snug text-espresso">{p.name}</p>
                    <p className="mt-0.5 text-[12px] text-clay">
                      <span className={p.brand ? "font-medium text-espresso" : "text-warn"}>{p.brand || "No brand set"}</span> · {categoryName(p.category)} · {sold30.get(p.id) ?? 0} sold in 30 days
                    </p>
                    <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      {draftIds.has(p.id) && (
                        <span className="rounded-full border border-gold/35 px-2 py-0.5 text-[12px] text-sand">Demo · not saved</span>
                      )}
                      {!p.published && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-espresso/20 px-2 py-0.5 text-[12px] text-clay">
                          <EyeOff size={10} /> Hidden
                        </span>
                      )}
                      <button onClick={() => setParam("edit", p.id)} className="inline-flex items-center gap-1 text-[12px] text-sand hover:text-espresso">
                        <Pencil size={11} /> Edit
                      </button>
                      {p.published && !p.id.startsWith("draft-") && (
                        <Link href={storeHref(`/product/${p.slug}`)} className="inline-flex items-center gap-1 text-[12px] text-clay hover:text-espresso">
                          View in store <ExternalLink size={11} />
                        </Link>
                      )}
                    </span>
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
                          <button onClick={() => adjust(p.id, r.variantId, r.stock, -1)} aria-label={`Remove one ${p.name} ${r.variant}`} className="grid h-8 w-8 place-items-center rounded-md border border-espresso/20 text-espresso hover:border-espresso">
                            <Minus size={13} />
                          </button>
                          <span className="w-10 text-center text-espresso tabular-nums" aria-live="polite">{s}</span>
                          <button onClick={() => adjust(p.id, r.variantId, r.stock, 1)} aria-label={`Add one ${p.name} ${r.variant}`} className="grid h-8 w-8 place-items-center rounded-md border border-espresso/20 text-espresso hover:border-espresso">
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
        <p className="rounded-lg border border-espresso/15 bg-bone px-5 py-14 text-center text-[14px] text-clay">No products match.</p>
      )}
      <p className="mt-4 text-[12px] text-clay">
        {live ? "Stock goes down automatically when an order is paid, and back up if it is cancelled or refunded." : "Stock changes and added products are for the demo and reset when the page reloads."}
      </p>

      {/* Floating add button (phones & tablets) */}
      <button
        onClick={() => setAdding(true)}
        aria-label="Add product"
        className="fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+80px)] z-30 grid h-14 w-14 place-items-center rounded-full bg-promo text-promo-ink shadow-[0_10px_30px_-8px_var(--shadow-deep)] transition-transform active:scale-90 lg:hidden"
      >
        <Plus size={24} strokeWidth={2} />
      </button>

      <SidePanel open={adding || Boolean(editing)} onClose={() => setParam("new", null)} title={editing ? `Edit ${editing.product.name}` : "Add product"}>
        {editing ? <ProductForm key={editing.product.id} initial={editing} onDone={() => setParam("edit", null)} /> : adding ? <ProductForm key="new" onDone={() => setAdding(false)} /> : null}
      </SidePanel>
    </>
  );
}
