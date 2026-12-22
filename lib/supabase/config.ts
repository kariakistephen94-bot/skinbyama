/**
 * Supabase connection settings. When the URL and public key are not set, the store runs on the
 * static catalogue in lib/catalog.ts and the dashboard shows demo data, exactly as before.
 * NEXT_PUBLIC_* values are inlined into the browser bundle, so they are referenced literally.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
/** Publishable key (sb_publishable_…). The legacy anon key is accepted as a fallback. */
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
export const supabaseEnabled = Boolean(supabaseUrl && supabaseAnonKey);

/** Public storage bucket for product photos (created by the migration). */
export const PRODUCT_IMAGES_BUCKET = "product-images";
