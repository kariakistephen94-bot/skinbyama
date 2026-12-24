"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Mail, Undo2 } from "lucide-react";
import { cn } from "@/lib/format";
import { useUI } from "@/lib/ui";
import { setMessageHandled } from "@/app/admin/actions";
import { PageTitle } from "./AdminShell";
import { useAdminData } from "./AdminData";
import { Segmented, longDate, shortDate } from "./ui";

type Tab = "messages" | "subscribers";

/** Messages from the contact form and newsletter sign-ups. */
export function Inbox() {
  const { messages, subscribers, mode } = useAdminData();
  const [tab, setTab] = useState<Tab>("messages");
  const [showHandled, setShowHandled] = useState(false);
  const [done, setDone] = useState<Record<number, boolean>>({});
  const notify = useUI((s) => s.notify);
  const router = useRouter();
  const handled = (id: number, base: boolean) => done[id] ?? base;
  const open = messages.filter((m) => !handled(m.id, m.handled));
  const list = showHandled ? messages : open;

  const toggle = async (id: number, to: boolean) => {
    setDone((d) => ({ ...d, [id]: to }));
    const res = await setMessageHandled(id, to);
    if (!res.ok) {
      setDone((d) => ({ ...d, [id]: !to }));
      return notify(`Couldn't update the message: ${res.error}`);
    }
    router.refresh();
  };

  if (mode === "demo")
    return (
      <>
        <PageTitle title="Inbox" subtitle="Messages from the contact form and newsletter sign-ups" />
        <p className="rounded-lg border border-espresso/15 bg-bone px-5 py-14 text-center text-[14px] text-clay">
          Connect Supabase to collect contact messages and newsletter sign-ups here. In demo mode the forms check what was typed and store nothing.
        </p>
      </>
    );

  return (
    <>
      <PageTitle
        title="Inbox"
        subtitle={`${open.length} open ${open.length === 1 ? "message" : "messages"} · ${subscribers.length.toLocaleString("en-NG")} newsletter ${subscribers.length === 1 ? "subscriber" : "subscribers"}`}
        actions={
          <Segmented
            label="Show"
            value={tab}
            onChange={setTab}
            options={[{ value: "messages", label: "Messages" }, { value: "subscribers", label: "Subscribers" }]}
          />
        }
      />

      {tab === "messages" ? (
        <>
          <label className="mb-4 inline-flex items-center gap-2 text-[12px] text-clay">
            <input type="checkbox" checked={showHandled} onChange={(e) => setShowHandled(e.target.checked)} /> Show answered messages
          </label>
          {list.length ? (
            <ul className="space-y-3">
              {list.map((m) => {
                const isDone = handled(m.id, m.handled);
                return (
                  <li key={m.id} className={cn("rounded-lg border border-espresso/15 bg-bone p-4 sm:p-5", isDone && "opacity-60")}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-[14px] text-espresso">
                        {m.name} <span className="text-[12px] text-clay">· {m.email}</span>
                      </p>
                      <time className="text-[12px] text-clay" title={longDate(m.createdAt)}>{shortDate(m.createdAt)}</time>
                    </div>
                    {m.product && <p className="mt-1 text-[12px] text-sand">About {m.product}</p>}
                    <p className="mt-3 whitespace-pre-line text-[14px] leading-relaxed text-ink/85">{m.message}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message to Skin by Ama")}`} className="btn-ghost h-9 gap-1.5 px-4 text-[12px]">
                        <Mail size={13} /> Reply by email
                      </a>
                      <button onClick={() => toggle(m.id, !isDone)} className="btn-ghost h-9 gap-1.5 px-4 text-[12px]">
                        {isDone ? <><Undo2 size={13} /> Mark as open</> : <><Check size={13} /> Mark as answered</>}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="rounded-lg border border-espresso/15 bg-bone px-5 py-14 text-center text-[14px] text-clay">{messages.length ? "All caught up." : "No messages yet."}</p>
          )}
        </>
      ) : subscribers.length ? (
        <>
          <div className="mb-3 flex justify-end">
            <a
              href={`data:text/csv;charset=utf-8,${encodeURIComponent(["email,signed_up", ...subscribers.map((s) => `${s.email},${s.createdAt}`)].join("\n"))}`}
              download="newsletter-subscribers.csv"
              className="btn-ghost h-9 px-4 text-[12px]"
            >
              Export CSV
            </a>
          </div>
          <ul className="divide-y divide-espresso/10 rounded-lg border border-espresso/15 bg-bone">
            {subscribers.map((s) => (
              <li key={s.email} className="flex justify-between gap-4 px-5 py-3 text-[13px]">
                <span className="truncate text-ink">{s.email}</span>
                <span className="shrink-0 text-clay tabular-nums">{shortDate(s.createdAt)}</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="rounded-lg border border-espresso/15 bg-bone px-5 py-14 text-center text-[14px] text-clay">No sign-ups yet.</p>
      )}
    </>
  );
}
