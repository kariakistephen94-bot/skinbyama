"use client";
import { createContext, useContext, useMemo } from "react";
import { demoData } from "@/lib/admin/demo";
import type { AdminCustomer, AdminData } from "@/lib/admin/shared";

type Ctx = AdminData & { getCustomer: (id: string) => AdminCustomer | undefined };
const AdminDataContext = createContext<Ctx | null>(null);

/** Live Supabase data when signed in to a connected store; generated demo data otherwise. */
export function AdminDataProvider({ live, children }: { live: AdminData | null; children: React.ReactNode }) {
  const data = live ?? demoData;
  const value = useMemo(() => {
    const byId = new Map(data.customers.map((c) => [c.id, c]));
    return { ...data, getCustomer: (id: string) => byId.get(id) };
  }, [data]);
  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

export function useAdminData() {
  const v = useContext(AdminDataContext);
  if (!v) throw new Error("useAdminData must be used inside <AdminDataProvider>");
  return v;
}
