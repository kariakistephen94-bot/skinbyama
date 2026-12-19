import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";

/** Demo figures are anchored to today's date, so render per request rather than at build time. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · Skin by Ama" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
