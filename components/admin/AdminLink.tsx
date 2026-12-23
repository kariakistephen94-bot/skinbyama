"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, type ComponentProps } from "react";
import { adminHref, dropAdminPrefix } from "@/lib/hosts";

const OnAdminHost = createContext(false);

export function AdminHostProvider({ value, children }: { value: boolean; children: React.ReactNode }) {
  return <OnAdminHost.Provider value={value}>{children}</OnAdminHost.Provider>;
}

/** Turns an /admin/… path into the address to use on the current host. */
export function useAdminHref() {
  const onAdminHost = useContext(OnAdminHost);
  return useCallback((href: string) => adminHref(href, onAdminHost), [onAdminHost]);
}

/** The current page as an /admin/… path, whichever host it is shown on. */
export function useAdminPathname() {
  const path = dropAdminPrefix(usePathname());
  return path === "/" ? "/admin" : `/admin${path}`;
}

/** A link that takes /admin/… paths and drops the prefix on the admin subdomain. */
export function AdminLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  return <Link href={useAdminHref()(href)} {...props} />;
}
