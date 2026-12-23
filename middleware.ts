import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { adminUrl, isAdminHost } from "@/lib/hosts";
import { supabaseAnonKey, supabaseEnabled, supabaseUrl } from "@/lib/supabase/config";

/**
 * Keeps the shop and the dashboard on their own hosts: the admin subdomain only serves /admin, and
 * /admin on the shop's host goes to the admin subdomain once NEXT_PUBLIC_ADMIN_URL is set.
 */
function hostRedirect(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = request.headers.get("host");
  const onAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminHost(host)) {
    if (onAdminPath) return null;
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return onAdminPath && adminUrl ? NextResponse.redirect(`${adminUrl}${pathname}${search}`) : null;
}

/**
 * Routes each host to its part of the app, then keeps the admin's Supabase session fresh and sends
 * signed-out visitors to /admin/login. The session part does nothing in demo mode (no Supabase configured).
 */
export async function middleware(request: NextRequest) {
  const redirect = hostRedirect(request);
  if (redirect) return redirect;
  if (!supabaseEnabled) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const onLogin = pathname === "/admin/login";
  if (!user && !onLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = pathname === "/admin" ? "" : `?next=${encodeURIComponent(pathname + request.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  if (user && onLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return NextResponse.redirect(url);
  }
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
