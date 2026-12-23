"use client";
import { LogOut } from "lucide-react";
import { useAdminHref } from "./AdminLink";
import { browserSupabase } from "@/lib/supabase/client";

export function SignOutButton({ className, compact }: { className?: string; compact?: boolean }) {
  const adminHref = useAdminHref();
  return (
    <button
      type="button"
      onClick={async () => {
        await browserSupabase().auth.signOut();
        window.location.assign(adminHref("/admin/login"));
      }}
      className={className}
      aria-label={compact ? "Sign out" : undefined}
    >
      <LogOut size={compact ? 18 : 14} strokeWidth={1.5} />
      {!compact && <span>Sign out</span>}
    </button>
  );
}
