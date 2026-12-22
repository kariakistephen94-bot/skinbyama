import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl } from "./config";

/** Acts as the signed-in visitor (admin dashboard). Row level security applies. */
export async function sessionSupabase() {
  const store = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only. The middleware refreshes the session.
        }
      },
    },
  });
}

/** Anonymous, cookie-free client for public catalogue reads (safe to use inside caches). */
let anon: SupabaseClient | null = null;
export function publicSupabase() {
  if (!anon) anon = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return anon;
}

/**
 * Secret-key client (sb_secret_…) for trusted server work: placing orders, confirming payments,
 * saving newsletter sign-ups and messages. It acts as the service_role database role, so it
 * bypasses row level security: never expose it to the browser.
 */
let service: SupabaseClient | null = null;
export function serviceSupabase() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("SUPABASE_SECRET_KEY is not set. The store needs it to save orders, messages and sign-ups.");
  if (!service) service = createClient(supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return service;
}
