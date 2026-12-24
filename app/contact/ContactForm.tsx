"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { getProduct } from "@/lib/commerce";

export function ContactForm() {
  const sp = useSearchParams();
  const product = getProduct(sp.get("product") ?? "");
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: sp.get("topic") === "review" ? "Product feedback" : "General question",
    message: product ? `About ${product.name}: ` : "",
  });
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("busy");
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, product: product?.name }) }).catch(() => null);
    const d = await res?.json().catch(() => null);
    if (res?.ok) setState("done");
    else {
      setState("error");
      setErr(d?.error ?? "Something went wrong. Please try again.");
    }
  }

  if (state === "done")
    return (
      <div className="bg-cream p-10">
        <Check className="text-cocoa" />
        <p className="display mt-4 text-[36px]">Message received.</p>
        <p className="mt-2 text-[15px] text-clay">Thank you, {form.name.split(" ")[0]}. We&apos;ll reply to {form.email} as soon as we can.</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <label className="block"><span className="mb-1.5 block text-[12px] text-clay">Name *</span><input className="field" required value={form.name} onChange={set("name")} autoComplete="name" /></label>
      <label className="block"><span className="mb-1.5 block text-[12px] text-clay">Email *</span><input className="field" type="email" required value={form.email} onChange={set("email")} autoComplete="email" /></label>
      <label className="block sm:col-span-2"><span className="mb-1.5 block text-[12px] text-clay">Topic</span>
        <select className="field cursor-pointer" value={form.topic} onChange={set("topic")}>
          {["General question", "An existing order", "Product feedback", "Request a product or brand", "Ingredients & allergies", "Wholesale & partnerships"].map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label className="block sm:col-span-2"><span className="mb-1.5 block text-[12px] text-clay">Message *</span><textarea className="field h-40 py-3" required minLength={5} value={form.message} onChange={set("message")} /></label>
      {state === "error" && <p role="alert" className="text-[13px] text-danger sm:col-span-2">{err}</p>}
      <button disabled={state === "busy"} className="btn-primary w-fit">{state === "busy" && <Loader2 size={15} className="animate-spin" />} Send message</button>
    </form>
  );
}
