import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { adminHref, adminUrl, dropAdminPrefix, isAdminHost } from "@/lib/hosts";
import { supabaseAnonKey, supabaseEnabled, supabaseUrl } from "@/lib/supabase/config";

/** Dashboard pages, by their address on the admin subdomain. Add new top-level pages here. */
const PAGES = ["", "orders", "products", "customers", "inbox", "settings", "login"];

/**
 * The admin subdomain shows the dashboard without /admin in the address: admin.skinbyama.com/orders is
 * the app's /admin/orders. On the shop's own host the dashboard is at /admin, until NEXT_PUBLIC_ADMIN_URL
 * is set; then /admin goes to the subdomain.
 * After that, this keeps the admin's Supabase session fresh and sends signed-out visitors to the
 * login page (not in demo mode, when Supabase isn't configured).
 */
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const onAdminHost = isAdminHost(request.headers.get("host"));
  const hasPrefix = pathname === "/admin" || pathname.startsWith("/admin/");
  /** Redirects to a dashboard page, given as an /admin/… path. */
  const go = (page: string, query = "") => {
    const url = request.nextUrl.clone();
    url.pathname = adminHref(page, onAdminHost);
    url.search = query;
    return NextResponse.redirect(url);
  };

  if (onAdminHost) {
    if (hasPrefix) return go(pathname, search); // older links
    if (!PAGES.includes(pathname.split("/")[1])) return go("/admin");
  } else if (adminUrl) return NextResponse.redirect(`${adminUrl}${dropAdminPrefix(pathname)}${search}`);

  const page = hasPrefix ? pathname : `/admin${pathname === "/" ? "" : pathname}`;
  const show = () => {
    if (!onAdminHost) return NextResponse.next({ request });
    const url = request.nextUrl.clone();
    url.pathname = page;
    return NextResponse.rewrite(url, { request });
  };
  if (!supabaseEnabled) return show();

  let response = show();
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = show();
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const onLogin = page === "/admin/login";
  if (!user && !onLogin) return go("/admin/login", page === "/admin" ? "" : `?next=${encodeURIComponent(pathname + search)}`);
  if (user && onLogin) return go("/admin");
  return response;
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    // Every other page, on the admin subdomain only (not API routes, build assets or files).
    { source: "/((?!api/|_next/|.*\\..*).*)", has: [{ type: "host", value: "admin\\..*" }] },
  ],
};
