import type { Metadata } from "next";
import { headers } from "next/headers";
import { AdminHostProvider } from "@/components/admin/AdminLink";
import { isAdminHost } from "@/lib/hosts";

/** Admin pages read live (or date-anchored demo) data, so render per request rather than at build time. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · Skin by Ama" },
  robots: { index: false, follow: false },
};

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <AdminHostProvider value={isAdminHost((await headers()).get("host"))}>{children}</AdminHostProvider>;
}
