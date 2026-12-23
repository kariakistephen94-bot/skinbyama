/**
 * The shop and the dashboard are one app served on two hosts: the shop on NEXT_PUBLIC_SITE_URL and
 * the dashboard on NEXT_PUBLIC_ADMIN_URL (an "admin." subdomain, e.g. https://admin.skinbyama.com).
 * Without NEXT_PUBLIC_ADMIN_URL the dashboard also stays available at /admin on the shop's own host.
 * NEXT_PUBLIC_* values are inlined into the browser bundle, so they are referenced literally.
 */
const trim = (url?: string) => (url ?? "").replace(/\/+$/, "");
export const siteUrl = trim(process.env.NEXT_PUBLIC_SITE_URL);
export const adminUrl = trim(process.env.NEXT_PUBLIC_ADMIN_URL);

export const isAdminHost = (host: string | null) => Boolean(host?.toLowerCase().startsWith("admin."));

/** Link from the dashboard to a shop page: absolute, because the dashboard has its own host. */
export const storeHref = (path: string) => `${siteUrl}${path}`;

/**
 * Dashboard pages live under /admin in the app. On the admin subdomain that prefix is dropped from
 * the address (admin.skinbyama.com/orders); middleware.ts maps it back.
 */
export const dropAdminPrefix = (href: string) => {
  const rest = href.replace(/^\/admin(?=[/?#]|$)/, "");
  return rest.startsWith("/") ? rest : `/${rest}`;
};
export const adminHref = (href: string, onAdminHost: boolean) => (onAdminHost && href.startsWith("/") ? dropAdminPrefix(href) : href);
