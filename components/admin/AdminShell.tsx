"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, ShoppingBag, Package, Users, ExternalLink, FlaskConical, Store, MoreHorizontal, Settings, CreditCard, AlertTriangle, ChevronRight, PackagePlus, Inbox } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { cn } from "@/lib/format";
import { storeHref } from "@/lib/hosts";
import { LOW_STOCK } from "@/lib/admin/shared";
import { useAdminData } from "./AdminData";
import { AdminLink as Link, useAdminPathname } from "./AdminLink";
import { SignOutButton } from "./SignOutButton";
import { ThemeToggle } from "@/components/ThemeToggle";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/customers", label: "Customers", icon: Users },
];
const sidebarExtra = [
  { href: "/admin/inbox", label: "Inbox", icon: Inbox },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function NavLinks() {
  const pathname = useAdminPathname();
  const { messages } = useAdminData();
  const unread = messages.filter((m) => !m.handled).length;
  return (
    <ul className="space-y-1">
      {[...nav, ...sidebarExtra].map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 text-[14px] transition-colors",
                active ? "bg-linen text-espresso shadow-[inset_2px_0_0_var(--color-gold)]" : "text-clay hover:bg-cream hover:text-espresso"
              )}
            >
              <Icon size={17} strokeWidth={1.5} />
              {label}
              {href === "/admin/inbox" && unread > 0 && (
                <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-sand px-1.5 text-[10.5px] font-semibold text-night tabular-nums">{unread}</span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function DemoNote() {
  return (
    <div className="border border-gold/25 bg-gold/[0.06] p-3 text-[12px] leading-relaxed text-ink/80">
      <p className="flex items-center gap-2 font-medium text-espresso">
        <FlaskConical size={14} strokeWidth={1.6} className="text-sand" /> Demo data
      </p>
      <p className="mt-1">Orders, customers and stock are generated samples. Changes you make here are not saved.</p>
    </div>
  );
}

function LiveNote() {
  const { user } = useAdminData();
  return (
    <div className="space-y-2 border border-espresso/10 p-3 text-[12px] leading-relaxed text-ink/80">
      <p className="flex items-center gap-2 font-medium text-espresso">
        <span className="h-2 w-2 rounded-full bg-[#0aac23]" aria-hidden /> Live store
      </p>
      {user && <p className="truncate text-clay">{user.email}</p>}
      <SignOutButton className="inline-flex items-center gap-1.5 text-clay transition-colors hover:text-espresso" />
    </div>
  );
}

/** App-style bottom tab bar for phones and tablets, with a "More" sheet. */
function TabBar() {
  const pathname = useAdminPathname();
  const { orders, stock, messages, mode } = useAdminData();
  const toShip = orders.filter((o) => o.status === "processing" || o.status === "pending_payment").length;
  const awaiting = orders.filter((o) => o.status === "pending_payment").length;
  const lowStock = stock.filter((r) => r.stock < LOW_STOCK).length;
  const unread = messages.filter((m) => !m.handled).length;
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [pathname]);
  useEffect(() => {
    if (!more) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setMore(false);
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [more]);
  const moreActive = more || pathname.startsWith("/admin/settings") || pathname.startsWith("/admin/inbox");

  const tabClass = (active: boolean) =>
    cn(
      "relative flex h-full w-full flex-col items-center justify-center gap-1 text-[10.5px] tracking-wide transition-[color,transform] duration-200 active:scale-90 [-webkit-tap-highlight-color:transparent]",
      active ? "text-espresso" : "text-clay"
    );
  const pill = <motion.span layoutId="tab-pill" className="absolute top-[7px] h-8 w-14 rounded-full bg-gold/15" transition={{ type: "spring", stiffness: 500, damping: 38 }} aria-hidden />;

  return (
    <>
      <AnimatePresence>
        {more && (
          <div className="fixed inset-0 z-[35] lg:hidden" role="dialog" aria-modal="true" aria-label="More">
            <motion.div className="absolute inset-0 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMore(false)} />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, i) => (i.offset.y > 80 || i.velocity.y > 500) && setMore(false)}
              className="absolute inset-x-0 bottom-0 rounded-t-[22px] border-t border-gold/20 bg-cream px-4 pb-[calc(env(safe-area-inset-bottom)+84px)] pt-3"
            >
              <span className="mx-auto mb-4 block h-1 w-10 rounded-full bg-espresso/20" aria-hidden />
              <p className="mb-3 px-2 text-[11px] tracking-[0.2em] text-clay uppercase">More</p>
              <ul className="overflow-hidden rounded-2xl bg-linen">
                {[
                  { href: "/admin/products?new=1", label: "Add product", note: "Name, sizes, prices and photo", Icon: PackagePlus },
                  { href: "/admin/orders?status=pending_payment", label: "Awaiting payment", note: `${awaiting} orders`, Icon: CreditCard },
                  { href: "/admin/products?stock=low", label: "Low stock", note: `${lowStock} sizes under ${LOW_STOCK}`, Icon: AlertTriangle },
                  { href: "/admin/inbox", label: "Inbox", note: unread ? `${unread} new ${unread === 1 ? "message" : "messages"}` : "Messages and sign-ups", Icon: Inbox },
                  { href: "/admin/settings", label: "Store settings", note: "Delivery, payments, contact", Icon: Settings },
                  { href: storeHref("/"), label: "View store", note: "Open the shop", Icon: Store },
                ].map(({ href, label, note, Icon }) => (
                  <li key={href} className="border-b border-espresso/[0.07] last:border-0">
                    <Link href={href} onClick={() => setMore(false)} className="flex items-center gap-3.5 px-4 py-3.5 active:bg-espresso/[0.05]">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold/12 text-sand">
                        <Icon size={18} strokeWidth={1.6} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] text-espresso">{label}</span>
                        <span className="block text-[12px] text-clay">{note}</span>
                      </span>
                      <ChevronRight size={16} className="text-clay" />
                    </Link>
                  </li>
                ))}
              </ul>
              {mode === "demo" ? (
                <div className="mt-3 flex gap-3 rounded-2xl bg-linen px-4 py-3.5 text-[12px] leading-relaxed text-ink/80">
                  <FlaskConical size={16} strokeWidth={1.6} className="mt-0.5 shrink-0 text-sand" />
                  <p><span className="text-espresso">Demo data.</span> Orders, customers and stock are generated samples. Changes you make are not saved.</p>
                </div>
              ) : (
                <SignOutButton className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-linen px-4 py-3.5 text-[14px] text-espresso active:bg-espresso/[0.05]" />
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-40 border-t border-espresso/10 bg-night/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <ul className="mx-auto grid h-[64px] max-w-md grid-cols-5">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = !more && (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
            return (
              <li key={href}>
                <Link href={href} aria-current={active ? "page" : undefined} className={tabClass(active)}>
                  {active && pill}
                  <span className="relative">
                    <Icon size={21} strokeWidth={active ? 1.9 : 1.5} className={active ? "text-sand" : undefined} />
                    {href === "/admin/orders" && toShip > 0 && (
                      <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-sand px-1 text-[9.5px] font-semibold text-night tabular-nums">{toShip}</span>
                    )}
                  </span>
                  <span className="relative">{label}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <button onClick={() => setMore((m) => !m)} aria-expanded={more} aria-haspopup="dialog" className={tabClass(moreActive)}>
              {moreActive && pill}
              <MoreHorizontal size={21} strokeWidth={moreActive ? 1.9 : 1.5} className={cn("relative", moreActive && "text-sand")} />
              <span className="relative">More</span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { mode } = useAdminData();
  return (
    <div className="min-h-dvh bg-bone lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-espresso/10 bg-night px-4 py-6 lg:flex">
        <Link href="/admin" className="px-3" aria-label="Skin by Ama admin">
          <Logo className="w-[112px]" />
        </Link>
        <p className="mt-2 px-3 text-[11px] tracking-[0.24em] text-clay uppercase">Admin</p>
        <nav aria-label="Admin" className="mt-10">
          <NavLinks />
        </nav>
        <div className="mt-auto space-y-4">
          {mode === "demo" ? <DemoNote /> : <LiveNote />}
          <ThemeToggle withLabel size={14} className="px-3 text-[13px] text-clay hover:text-espresso hover:opacity-100" />
          <Link href={storeHref("/")} className="flex items-center gap-2 px-3 text-[13px] text-clay transition-colors hover:text-espresso">
            <ExternalLink size={14} strokeWidth={1.5} /> View store
          </Link>
        </div>
      </aside>

      {/* App bar (phones & tablets) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-espresso/10 bg-night/92 px-4 pt-[env(safe-area-inset-top)] backdrop-blur-xl lg:hidden">
        <Link href="/admin" aria-label="Skin by Ama admin" className="flex items-center gap-2.5">
          <Logo className="w-[78px]" />
          <span className="text-[10px] tracking-[0.24em] text-clay uppercase">Admin</span>
        </Link>
        <div className="flex items-center gap-1">
          {mode === "demo" && (
            <span className="flex items-center gap-1 rounded-full border border-gold/30 px-2.5 py-1 text-[10px] tracking-[0.14em] text-sand uppercase">
              <FlaskConical size={11} /> Demo
            </span>
          )}
          <ThemeToggle className="grid h-10 w-10 place-items-center text-clay active:scale-90" />
          <Link href={storeHref("/")} aria-label="View store" className="grid h-10 w-10 place-items-center text-clay active:scale-90">
            <Store size={19} strokeWidth={1.5} />
          </Link>
        </div>
      </header>

      <div className="min-w-0 px-4 pb-[calc(env(safe-area-inset-bottom)+96px)] pt-5 sm:px-6 lg:px-10 lg:pb-20 lg:pt-10">{children}</div>

      <TabBar />
    </div>
  );
}

export function PageTitle({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="display text-[clamp(2.2rem,4vw,3.2rem)]">{title}</h1>
        {subtitle && <p className="mt-2 text-[14px] text-clay">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}
