"use client";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, CheckCircle2, Clock, CreditCard, Truck, XCircle, RotateCcw, X } from "lucide-react";
import type { OrderStatus } from "@/lib/admin/shared";
import { statusLabel } from "@/lib/admin/shared";
import { cn } from "@/lib/format";

/* Status colours (reserved, never used for data series). Always paired with an icon and a label. */
const STATUS = {
  good: "var(--color-ok)",
  warning: "var(--color-warn)",
  serious: "var(--color-clay)",
  critical: "var(--color-danger)",
  neutral: "var(--color-info)",
} as const;

const statusStyle: Record<OrderStatus, { color: string; Icon: typeof Clock }> = {
  pending_payment: { color: STATUS.warning, Icon: CreditCard },
  processing: { color: STATUS.warning, Icon: Clock },
  shipped: { color: STATUS.neutral, Icon: Truck },
  delivered: { color: STATUS.good, Icon: CheckCircle2 },
  cancelled: { color: STATUS.critical, Icon: XCircle },
  refunded: { color: STATUS.serious, Icon: RotateCcw },
};

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const { color, Icon } = statusStyle[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] text-ink", className)}>
      <Icon size={14} strokeWidth={1.8} style={{ color }} aria-hidden />
      {statusLabel[status]}
    </span>
  );
}

export function StockBadge({ stock, low }: { stock: number; low: number }) {
  const s = stock === 0 ? { c: STATUS.critical, t: "Out of stock", I: XCircle } : stock < low ? { c: STATUS.warning, t: "Low stock", I: Clock } : { c: STATUS.good, t: "In stock", I: CheckCircle2 };
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] text-ink">
      <s.I size={14} strokeWidth={1.8} style={{ color: s.c }} aria-hidden />
      {s.t}
    </span>
  );
}

export function Card({ title, subtitle, action, children, className }: { title?: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("min-w-0 rounded-lg border border-espresso/15 bg-bone p-5 sm:p-6", className)}>
      {(title || action) && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {title && <h2 className="text-[16px] font-bold tracking-tight text-espresso">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-[12px] text-clay">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Stat tile: label, value, optional delta vs a named period. */
export function StatTile({ label, value, delta, period, upIsGood = true }: { label: string; value: string; delta?: number | null; period?: string; upIsGood?: boolean }) {
  const has = typeof delta === "number" && Number.isFinite(delta);
  const up = has && delta! >= 0;
  const good = has && (up === upIsGood);
  return (
    <div className="min-w-0 rounded-lg border border-espresso/15 bg-bone p-5">
      <p className="text-[12px] text-clay">{label}</p>
      <p className="mt-2 text-[clamp(1.5rem,2.6vw,2rem)] font-bold tracking-tight text-espresso tabular-nums">{value}</p>
      {has && (
        <p className="mt-2 flex flex-wrap items-center gap-1 text-[12px] text-clay">
          <span className="inline-flex items-center gap-0.5 font-medium tabular-nums" style={{ color: good ? "var(--color-ok)" : "var(--color-danger)" }}>
            {up ? <ArrowUpRight size={14} aria-hidden /> : <ArrowDownRight size={14} aria-hidden />}
            {up ? "+" : "−"}
            {Math.abs(delta! * 100).toFixed(1)}%
          </span>
          <span>vs {period}</span>
        </p>
      )}
    </div>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex w-full rounded-lg border border-espresso/15 bg-bone p-0.5 sm:inline-flex sm:w-auto">
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn("flex-1 rounded-[5px] px-3 py-2 text-[12px] font-medium transition-colors sm:flex-none sm:py-1.5", value === o.value ? "bg-espresso text-night" : "text-clay hover:text-espresso")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SidePanel({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
          <motion.div className="absolute inset-0 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[520px] flex-col bg-bone"
          >
            <div className="flex items-center justify-between border-b border-espresso/10 px-5 py-4 sm:px-6">
              <h2 className="text-[17px] font-bold tracking-tight text-espresso">{title}</h2>
              <button onClick={onClose} aria-label="Close" className="-mr-2 p-2 text-clay hover:text-espresso">
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-6 pb-[calc(env(safe-area-inset-bottom)+24px)] sm:px-6">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className="field h-10 w-full sm:max-w-xs"
    />
  );
}

export const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" });
export const longDate = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });
