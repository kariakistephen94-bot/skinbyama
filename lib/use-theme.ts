"use client";
import { useSyncExternalStore } from "react";
import type { Theme } from "@/lib/theme";

/** The current theme, updated live when the switcher changes it (watches data-theme on <html>). */
function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}
const read = (): Theme => (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, read, () => "light");
}
