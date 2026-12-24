"use client";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (res?.ok) {
      setState("done");
      setEmail("");
    } else {
      setState("error");
      setMsg(data?.error ?? "Something went wrong. Please try again.");
    }
  }

  if (state === "done")
    return (
      <p className="mt-5 flex items-center gap-2 text-[14px] text-sand">
        <Check size={16} /> You&apos;re in. We&apos;ll email you when there&apos;s something new.
      </p>
    );

  return (
    <form onSubmit={submit} className="mt-5">
      <div className="flex rounded-md border border-espresso/30 bg-bone focus-within:border-espresso">
        <label htmlFor="nl-email" className="sr-only">Email address</label>
        <input
          id="nl-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          className="h-12 min-w-0 flex-1 bg-transparent px-4 text-[16px] text-espresso outline-none placeholder:text-clay"
        />
        <button disabled={state === "loading"} aria-label="Subscribe" className="px-4 text-espresso hover:opacity-70">
          <ArrowRight size={18} strokeWidth={1.4} />
        </button>
      </div>
      {state === "error" && <p className="mt-2 text-[12px] text-sand">{msg}</p>}
    </form>
  );
}
