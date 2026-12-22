import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { supabaseEnabled } from "@/lib/supabase/config";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/layout/Logo";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  // Demo mode has no accounts: go straight to the dashboard.
  if (!supabaseEnabled) redirect("/admin");
  const next = (await searchParams).next;
  return (
    <div className="grid min-h-dvh place-items-center bg-bone px-5 py-16">
      <div className="w-full max-w-sm">
        <Logo className="mx-auto w-[120px]" />
        <p className="mt-3 text-center text-[11px] tracking-[0.24em] text-clay uppercase">Admin</p>
        <div className="mt-10 border border-espresso/10 bg-cream p-6 sm:p-8">
          <h1 className="display text-[2.2rem]">Sign in</h1>
          <p className="mt-2 text-[13px] text-clay">Use the email and password you were given for the store dashboard.</p>
          <LoginForm next={next && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin"} />
        </div>
      </div>
    </div>
  );
}
