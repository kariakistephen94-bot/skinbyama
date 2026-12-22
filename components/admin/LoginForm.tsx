"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { browserSupabase } from "@/lib/supabase/client";

export function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await browserSupabase().auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setBusy(false);
      setError(error.message === "Invalid login credentials" ? "That email and password don't match an account." : error.message);
      return;
    }
    // Full navigation so the server sees the new session cookie.
    window.location.assign(next);
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4 text-[14px]">
      <div>
        <label htmlFor="login-email" className="mb-1.5 block text-[12px] tracking-wide text-ink">Email</label>
        <input id="login-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="field h-11" />
      </div>
      <div>
        <label htmlFor="login-password" className="mb-1.5 block text-[12px] tracking-wide text-ink">Password</label>
        <input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field h-11" />
      </div>
      {error && <p role="alert" className="text-[13px] text-[#e7957f]">{error}</p>}
      <button type="submit" disabled={busy} className="btn-primary h-12 w-full gap-2 text-[12px]">
        {busy && <Loader2 size={15} className="animate-spin" />} Sign in
      </button>
    </form>
  );
}
