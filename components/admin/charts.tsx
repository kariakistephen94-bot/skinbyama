"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { naira } from "@/lib/format";

/* Single-series charts in the brand's metallic gold (a deeper gold in the light theme), ≥3:1 against the card surface. */
const SERIES = "var(--color-series)";
const GRID = "color-mix(in srgb, var(--color-espresso) 8%, transparent)";

export function compactNaira(n: number) {
  if (n >= 1_000_000) return `₦${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
  if (n >= 10_000) return `₦${Math.round(n / 1000)}K`;
  return naira(n);
}

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export interface Point {
  label: string; // tooltip date label
  tick: string; // short axis label
  value: number;
  orders: number;
}

/** Revenue over time: 2px line, 10% wash, hairline grid, crosshair + tooltip. */
export function RevenueChart({ data, height = 260 }: { data: Point[]; height?: number }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const pad = { t: 12, r: 12, b: 28, l: 52 };
  const W = Math.max(width, 280);
  const H = height;
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const max = niceMax(Math.max(...data.map((d) => d.value), 0));
  const x = (i: number) => pad.l + (data.length <= 1 ? iw / 2 : (i / (data.length - 1)) * iw);
  const y = (v: number) => pad.t + ih - (v / max) * ih;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max);
  const xEvery = Math.ceil(data.length / Math.max(2, Math.floor(iw / 90)));

  const path = useMemo(() => data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(""), [data, W, max]); // eslint-disable-line react-hooks/exhaustive-deps
  const area = `${path}L${x(data.length - 1)},${pad.t + ih}L${x(0)},${pad.t + ih}Z`;

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - pad.l) / iw) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };

  const h = hover !== null ? data[hover] : null;
  const last = data[data.length - 1];

  return (
    <div>
      <div ref={ref} className="relative">
        {width > 0 && (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width="100%"
            height={H}
            role="img"
            aria-label={`Revenue per day. Latest ${last?.label}: ${naira(last?.value ?? 0)}.`}
            onPointerMove={onMove}
            onPointerDown={onMove}
            onPointerLeave={() => setHover(null)}
            className="touch-pan-y select-none overflow-visible"
          >
            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth={1} />
                <text x={pad.l - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-clay text-[11px] tabular-nums">
                  {compactNaira(t)}
                </text>
              </g>
            ))}
            {data.map((d, i) =>
              i % xEvery === 0 || i === data.length - 1 ? (
                <text key={i} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"} className="fill-clay text-[11px]">
                  {d.tick}
                </text>
              ) : null
            )}
            <path d={area} fill={SERIES} fillOpacity={0.1} />
            <path d={path} fill="none" stroke={SERIES} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            {last && <circle cx={x(data.length - 1)} cy={y(last.value)} r={4} fill={SERIES} stroke="var(--color-cream)" strokeWidth={2} />}
            {h && hover !== null && (
              <g pointerEvents="none">
                <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} stroke="color-mix(in srgb, var(--color-espresso) 35%, transparent)" strokeWidth={1} />
                <circle cx={x(hover)} cy={y(h.value)} r={5} fill={SERIES} stroke="var(--color-cream)" strokeWidth={2} />
              </g>
            )}
          </svg>
        )}
        {h && hover !== null && (
          <div
            className="pointer-events-none absolute top-0 z-10 min-w-[150px] border border-espresso/15 bg-night/95 px-3 py-2 text-[12px] shadow-xl"
            style={{ left: Math.min(Math.max(x(hover) / W, 0.12), 0.8) * 100 + "%", transform: "translateX(-50%)" }}
          >
            <p className="text-clay">{h.label}</p>
            <p className="mt-1 flex items-center gap-2 text-espresso tabular-nums">
              <span className="h-0.5 w-3" style={{ background: SERIES }} aria-hidden /> {naira(h.value)}
            </p>
            <p className="mt-0.5 text-clay tabular-nums">{h.orders} {h.orders === 1 ? "order" : "orders"}</p>
          </div>
        )}
      </div>
      <TableToggle open={table} onToggle={() => setTable((t) => !t)} />
      {table && (
        <div className="mt-3 max-h-64 overflow-auto">
          <table className="w-full text-[12px] tabular-nums">
            <thead className="text-left text-clay">
              <tr><th className="py-1.5 font-normal">Date</th><th className="py-1.5 text-right font-normal">Orders</th><th className="py-1.5 text-right font-normal">Revenue</th></tr>
            </thead>
            <tbody className="divide-y divide-espresso/10">
              {data.map((d) => (
                <tr key={d.label}><td className="py-1.5">{d.label}</td><td className="py-1.5 text-right">{d.orders}</td><td className="py-1.5 text-right">{naira(d.value)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** Horizontal bars: one series, value at the tip, hover for share. */
export function BarList({ rows, format = naira, unit }: { rows: { label: string; value: number; sub?: string }[]; format?: (n: number) => string; unit?: string }) {
  const [table, setTable] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...rows.map((r) => r.value), 1);
  const total = rows.reduce((s, r) => s + r.value, 0) || 1;
  return (
    <div>
      <ul className="space-y-3.5">
        {rows.map((r, i) => (
          <li
            key={r.label}
            className="relative"
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(null)}
          >
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px]">
              <span className="truncate text-ink">{r.label}</span>
              <span className="shrink-0 text-espresso tabular-nums">{format(r.value)}</span>
            </div>
            <div className="h-2.5 w-full bg-espresso/[0.06]">
              <div className="h-full rounded-r-[4px] transition-[width] duration-700 ease-[var(--ease-luxe)]" style={{ width: `${Math.max((r.value / max) * 100, r.value ? 1.5 : 0)}%`, background: SERIES }} />
            </div>
            {hover === i && (
              <p className="absolute right-0 top-full z-10 mt-1 border border-espresso/15 bg-night/95 px-2.5 py-1.5 text-[11px] text-clay shadow-xl tabular-nums">
                {((r.value / total) * 100).toFixed(1)}% of total{r.sub ? ` · ${r.sub}` : ""}
              </p>
            )}
          </li>
        ))}
      </ul>
      <TableToggle open={table} onToggle={() => setTable((t) => !t)} />
      {table && (
        <table className="mt-3 w-full text-[12px] tabular-nums">
          <tbody className="divide-y divide-espresso/10">
            {rows.map((r) => (
              <tr key={r.label}>
                <td className="py-1.5">{r.label}</td>
                <td className="py-1.5 text-right">{format(r.value)}{unit ? ` ${unit}` : ""}</td>
                <td className="py-1.5 text-right text-clay">{((r.value / total) * 100).toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function TableToggle({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} aria-expanded={open} className="mt-4 text-[11px] tracking-[0.16em] text-clay uppercase transition-colors hover:text-espresso">
      {open ? "Hide table" : "Show as table"}
    </button>
  );
}
