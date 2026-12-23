"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useSelectedLayoutSegment } from "next/navigation";
import { useUI } from "@/lib/ui";

export function Toaster() {
  const toast = useUI((s) => s.toast);
  const admin = useSelectedLayoutSegment() === "admin";
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => useUI.setState({ toast: null }), 3200);
    return () => clearTimeout(t);
  }, [toast]);
  return (
    <div aria-live="polite" className={`pointer-events-none fixed inset-x-0 z-[90] flex justify-center px-4 ${admin ? "bottom-[calc(env(safe-area-inset-bottom)+80px)] lg:bottom-6" : "bottom-6"}`}>
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="border border-gold/30 bg-linen px-6 py-3 text-[13px] tracking-wide text-espresso shadow-2xl"
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
