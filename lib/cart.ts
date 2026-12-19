"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLine } from "./types";
import { resolveLines } from "./cart-core";
export { resolveLines } from "./cart-core";
export type { ResolvedLine } from "./cart-core";

interface CartState {
  lines: CartLine[];
  open: boolean;
  lastAdded: string | null;
  add: (productId: string, variantId: string, qty?: number) => void;
  setQty: (productId: string, variantId: string, qty: number) => void;
  remove: (productId: string, variantId: string) => void;
  clear: () => void;
  setOpen: (o: boolean) => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      lastAdded: null,
      add: (productId, variantId, qty = 1) =>
        set((s) => {
          const found = s.lines.find((l) => l.productId === productId && l.variantId === variantId);
          const lines = found
            ? s.lines.map((l) => (l === found ? { ...l, quantity: Math.min(20, l.quantity + qty) } : l))
            : [...s.lines, { productId, variantId, quantity: qty }];
          return { lines, open: true, lastAdded: `${productId}:${variantId}` };
        }),
      setQty: (productId, variantId, qty) =>
        set((s) => ({
          lines:
            qty <= 0
              ? s.lines.filter((l) => !(l.productId === productId && l.variantId === variantId))
              : s.lines.map((l) =>
                  l.productId === productId && l.variantId === variantId ? { ...l, quantity: Math.min(20, qty) } : l
                ),
        })),
      remove: (productId, variantId) =>
        set((s) => ({ lines: s.lines.filter((l) => !(l.productId === productId && l.variantId === variantId)) })),
      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),
    }),
    { name: "sba-cart", partialize: (s) => ({ lines: s.lines }) }
  )
);

export function useCartSummary() {
  const lines = useCart((s) => s.lines);
  const items = resolveLines(lines);
  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);
  return { items, subtotal, count };
}
