import type { Metadata } from "next";

/** Admin pages read live (or date-anchored demo) data, so render per request rather than at build time. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · Skin by Ama" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
