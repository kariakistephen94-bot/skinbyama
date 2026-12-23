import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminHref, isAdminHost } from "@/lib/hosts";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminDataProvider } from "@/components/admin/AdminData";
import { NoAccess } from "@/components/admin/NoAccess";
import { currentAdmin, loadLiveData } from "@/lib/admin/live";
import { supabaseEnabled } from "@/lib/supabase/config";

/**
 * With Supabase connected, the dashboard needs a signed-in admin and shows live data.
 * Without it, it stays the open demo with generated data.
 */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  if (!supabaseEnabled)
    return (
      <AdminDataProvider live={null}>
        <AdminShell>{children}</AdminShell>
      </AdminDataProvider>
    );

  const who = await currentAdmin();
  if (!who) redirect(adminHref("/admin/login", isAdminHost((await headers()).get("host"))));
  if (!who.isAdmin) return <NoAccess email={who.email} />;
  const live = await loadLiveData({ email: who.email });
  return (
    <AdminDataProvider live={live}>
      <AdminShell>{children}</AdminShell>
    </AdminDataProvider>
  );
}
