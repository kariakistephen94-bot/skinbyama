"use client";
import { create } from "zustand";
import type { AdminProduct } from "./shared";

/**
 * Demo mode only: products added or edited from the admin. Held in memory only:
 * nothing is sent to a server or written to storage, and a page reload clears them.
 */
export interface DraftProduct {
  product: AdminProduct;
  stock: Record<string, number>; // by variant id
}

interface DraftState {
  drafts: DraftProduct[];
  add: (d: DraftProduct) => void;
  remove: (id: string) => void;
}

export const useDrafts = create<DraftState>((set) => ({
  drafts: [],
  add: (d) => set((s) => ({ drafts: [d, ...s.drafts.filter((x) => x.product.id !== d.product.id)] })),
  remove: (id) =>
    set((s) => {
      const gone = s.drafts.find((d) => d.product.id === id);
      gone?.product.images?.forEach((u) => u.startsWith("blob:") && URL.revokeObjectURL(u));
      return { drafts: s.drafts.filter((d) => d.product.id !== id) };
    }),
}));
