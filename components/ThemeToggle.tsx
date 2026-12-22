"use client";
import { Moon, Sun } from "lucide-react";
import { applyTheme, currentTheme } from "@/lib/theme";
import { cn } from "@/lib/format";

/**
 * Switches between the dark and light themes. Both icons are rendered and CSS shows the right
 * one, so the server and browser render the same markup whatever theme is saved.
 */
export function ThemeToggle({ className, withLabel = false, size = 19 }: { className?: string; withLabel?: boolean; size?: number }) {
  return (
    <button
      type="button"
      onClick={() => applyTheme(currentTheme() === "light" ? "dark" : "light")}
      className={cn("inline-flex items-center gap-2 transition-opacity hover:opacity-60", className)}
      title="Switch theme"
    >
      <span className="in-dark-theme inline-flex items-center gap-2">
        <Sun size={size} strokeWidth={1.4} aria-hidden />
        <span className={withLabel ? undefined : "sr-only"}>Light theme</span>
      </span>
      <span className="in-light-theme inline-flex items-center gap-2">
        <Moon size={size} strokeWidth={1.4} aria-hidden />
        <span className={withLabel ? undefined : "sr-only"}>Dark theme</span>
      </span>
    </button>
  );
}
