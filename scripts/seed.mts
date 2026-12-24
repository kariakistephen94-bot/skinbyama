/**
 * Copies the built-in catalogue (lib/catalog.ts) into Supabase: categories, products, sizes,
 * sets and store settings. Only adds what is missing, so it is safe to run again and never
 * overwrites edits made in the dashboard.
 *
 *   npm run db:seed
 *
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (read from .env.local).
 * Starting stock for each size is 24 (0 for products marked out of stock): set real counts in the dashboard.
 */
import { createClient } from "@supabase/supabase-js";
import { brand, bundles, categories, products } from "../lib/catalog.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local first.");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
const STARTING_STOCK = 24;

async function insert(table: string, rows: object[], onConflict: string) {
  if (!rows.length) return;
  const { error, count } = await db.from(table).upsert(rows, { onConflict, ignoreDuplicates: true, count: "exact" });
  if (error) throw new Error(`${table}: ${error.message}`);
  console.log(`  ${table.padEnd(16)} ${count ?? 0} added (${rows.length} in catalogue)`);
}

console.log(`Seeding ${url}`);
await insert(
  "categories",
  categories.map((c, i) => ({ slug: c.slug, name: c.name, tagline: c.tagline, description: c.description, tone: c.tone, form: c.form, position: i })),
  "slug"
);
await insert(
  "products",
  products.map((p, i) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    ...(p.brand ? { brand: p.brand } : {}),
    category: p.category,
    summary: p.summary,
    description: p.description,
    form: p.form,
    color: p.color,
    accent: p.accent,
    images: p.images ?? [],
    ingredients: p.ingredients ?? null,
    how_to_use: p.howToUse ?? null,
    scent_notes: p.scentNotes ?? null,
    tags: p.tags,
    in_stock: p.inStock,
    published: true,
    position: i,
    created_at: p.createdAt,
  })),
  "id"
);
await insert(
  "variants",
  products.flatMap((p) => p.variants.map((v, i) => ({ product_id: p.id, id: v.id, label: v.label, price: v.price, stock: p.inStock ? STARTING_STOCK : 0, position: i }))),
  "product_id,id"
);
await insert(
  "bundles",
  bundles.map((b, i) => ({ id: b.id, slug: b.slug, name: b.name, description: b.description, price: b.price, position: i })),
  "id"
);
await insert(
  "bundle_items",
  bundles.flatMap((b) => b.productIds.map((product_id, i) => ({ bundle_id: b.id, product_id, position: i }))),
  "bundle_id,product_id"
);

// Store settings: fill in only if nothing has been saved yet.
const { data: settings, error } = await db.from("store_settings").select("brand").eq("id", 1).maybeSingle();
if (error) throw new Error(`store_settings: ${error.message}`);
if (!settings || !Object.keys(settings.brand ?? {}).length) {
  const { email, phone, whatsapp, instagram, city, freeShippingThreshold, shipping } = brand;
  const { error: e } = await db.from("store_settings").upsert({ id: 1, brand: { email, phone, whatsapp, instagram, city, freeShippingThreshold, shipping } });
  if (e) throw new Error(`store_settings: ${e.message}`);
  console.log("  store_settings   saved");
} else console.log("  store_settings   already set, left as is");
console.log("Done.");
