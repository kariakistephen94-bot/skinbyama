"use client";
import { create } from "zustand";

interface UIState {
  searchOpen: boolean;
  menuOpen: boolean;
  quickView: string | null;
  toast: { id: number; message: string } | null;
  setSearch: (o: boolean) => void;
  setMenu: (o: boolean) => void;
  setQuickView: (slug: string | null) => void;
  notify: (message: string) => void;
}

export const useUI = create<UIState>((set) => ({
  searchOpen: false,
  menuOpen: false,
  quickView: null,
  toast: null,
  setSearch: (searchOpen) => set({ searchOpen, menuOpen: false }),
  setMenu: (menuOpen) => set({ menuOpen }),
  setQuickView: (quickView) => set({ quickView }),
  notify: (message) => set({ toast: { id: Date.now(), message } }),
}));
