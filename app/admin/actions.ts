"use server";
/**
 * Dashboard writes. Each action runs as the signed-in user, so row level security (admins only)
 * applies on top of the check below. Catalogue changes refresh the shop straight away.
 */
import { randomBytes } from "crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { supabaseEnabled, supabaseUrl, PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/config";
import { sessionSupabase } from "@/lib/supabase/server";
import { CATALOG_TAG } from "@/lib/supabase/catalog";
import { emailPaymentConfirmed, getOrder } from "@/lib/orders";
import type { OrderStatus } from "@/lib/admin/shared";
import type { BrandSettings } from "@/lib/catalog-store";
import type { PackForm } from "@/lib/types";

export type ActionResult<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

const STATUSES: OrderStatus[] = ["pending_payment", "processing", "shipped", "delivered", "cancelled", "refunded"];
const FORMS: PackForm[] = ["pump", "jar", "bar", "tub", "flacon", "stick", "mist", "tube"];
const TAGS = ["bestseller", "new", "featured"] as const;
const IMAGE_PREFIX = `${supabaseUrl}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`;

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);

async function admin() {
  if (!supabaseEnabled) throw new Error("The store isn't connected to Supabase, so changes can't be saved.");
  const db = await sessionSupabase();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) throw new Error("Your session has ended. Sign in again.");
  const { data: ok } = await db.rpc("is_admin");
  if (!ok) throw new Error("This account doesn't have admin access.");
  return db;
}

function refreshShop() {
  revalidateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
}

async function run<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[admin action]", message);
    return { ok: false, error: message };
  }
}

// ── Orders ───────────────────────────────────────────────────────────────
export async function setOrderStatus(ref: string, status: OrderStatus) {
  return run(async () => {
    if (!STATUSES.includes(status)) throw new Error("Unknown status.");
    const db = await admin();
    const before = status === "processing" ? await getOrder(ref).catch(() => null) : null;
    const { error } = await db.rpc("set_order_status", { p_ref: ref, p_status: status });
    if (error) throw new Error(error.message);
    if (before?.status === "pending_payment") emailPaymentConfirmed(ref); // marked as paid by hand
    // Stock may have changed with the status.
    refreshShop();
  });
}

// ── Stock ────────────────────────────────────────────────────────────────
export async function adjustStock(productId: string, variantId: string, delta: number) {
  return run(async () => {
    if (!Number.isInteger(delta) || Math.abs(delta) > 10_000) throw new Error("Invalid amount.");
    const db = await admin();
    const { data, error } = await db.rpc("adjust_stock", { p_product: productId, p_variant: variantId, p_delta: delta });
    if (error) throw new Error(error.message);
    refreshShop(); // a size may have sold out or come back
    return Number(data);
  });
}

// ── Products ─────────────────────────────────────────────────────────────
export interface ProductInput {
  id?: string;
  name: string;
  brand: string;
  category: string;
  summary: string;
  description: string;
  form: PackForm;
  color: string;
  accent: string;
  tags: string[];
  inStock: boolean;
  published: boolean;
  images: string[];
  sizes: { id?: string; label: string; price: number; stock: number }[];
}

export async function saveProduct(input: ProductInput) {
  return run(async () => {
    const db = await admin();
    const name = String(input.name ?? "").trim().slice(0, 120);
    const brand = String(input.brand ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
    const summary = String(input.summary ?? "").trim().slice(0, 200);
    const description = String(input.description ?? "").trim().slice(0, 4000);
    if (!name) throw new Error("Give the product a name.");
    if (!summary) throw new Error("Add a one-line summary.");
    if (!FORMS.includes(input.form)) throw new Error("Pick a pack shape.");
    const hex = /^#[0-9a-f]{6}$/i;
    if (!hex.test(input.color) || !hex.test(input.accent)) throw new Error("Colours must be hex values like #e9cfa6.");
    const tags = TAGS.filter((t) => input.tags?.includes(t));
    const images = (input.images ?? []).filter((u) => typeof u === "string" && (u.startsWith(IMAGE_PREFIX) || /^\/products\/[\w./-]+$/.test(u))).slice(0, 8);
    const sizes = (input.sizes ?? []).slice(0, 6).map((s) => ({
      id: s.id,
      label: String(s.label ?? "").trim().slice(0, 30),
      price: Math.round(Number(s.price)),
      stock: Math.max(0, Math.round(Number(s.stock) || 0)),
    }));
    if (!sizes.length) throw new Error("Add at least one size.");
    if (sizes.some((s) => !s.label || !(s.price > 0))) throw new Error("Every size needs a name and a price above ₦0.");
    if (new Set(sizes.map((s) => s.label.toLowerCase())).size !== sizes.length) throw new Error("Each size needs a different name.");

    const { data: cat } = await db.from("categories").select("slug").eq("slug", input.category).maybeSingle();
    if (!cat) throw new Error("Pick a category.");

    let id = input.id;
    let slug: string;
    if (id) {
      const { data: existing, error } = await db.from("products").select("slug").eq("id", id).maybeSingle();
      if (error) throw new Error(error.message);
      if (!existing) throw new Error("That product no longer exists.");
      slug = existing.slug; // keep shop links stable when renaming
    } else {
      slug = slugify(name);
      if (!slug) throw new Error("Use letters or numbers in the name.");
      const { data: clash } = await db.from("products").select("id").eq("slug", slug).maybeSingle();
      if (clash) throw new Error("A product with this name already exists.");
      id = `p-${slug.slice(0, 40)}-${randomBytes(2).toString("hex")}`;
    }

    const row = { id, slug, name, brand, category: input.category, summary, description: description || summary, form: input.form, color: input.color, accent: input.accent, images, tags, in_stock: Boolean(input.inStock), published: Boolean(input.published) };
    const write = (r: Partial<typeof row>) => (input.id ? db.from("products").update(r).eq("id", id!) : db.from("products").insert({ ...r, position: -1 }));
    let { error: pErr } = await write(row);
    if (pErr?.code === "PGRST204" && pErr.message.includes("'brand'")) {
      // The database hasn't had the product_brand migration yet.
      if (brand) throw new Error("Brands can't be saved yet: the database needs the latest update (supabase/migrations, product_brand).");
      const { brand: _unset, ...rest } = row;
      ({ error: pErr } = await write(rest));
    }
    if (pErr) throw new Error(pErr.message);

    // Sizes: keep ids of existing sizes (orders refer to them), give new ones unique ids.
    const used = new Set(sizes.map((s) => s.id).filter(Boolean) as string[]);
    const variants = sizes.map((s, i) => {
      let vid = s.id;
      if (!vid) {
        const base = slugify(s.label) || "size";
        vid = base;
        for (let n = 2; used.has(vid); n++) vid = `${base}-${n}`;
        used.add(vid);
      }
      return { product_id: id!, id: vid, label: s.label, price: s.price, stock: s.stock, position: i };
    });
    const { error: vErr } = await db.from("variants").upsert(variants, { onConflict: "product_id,id" });
    if (vErr) throw new Error(vErr.message);
    const keep = variants.map((v) => v.id);
    const { error: dErr } = await db.from("variants").delete().eq("product_id", id!).not("id", "in", `(${keep.map((k) => `"${k.replace(/"/g, "")}"`).join(",")})`);
    if (dErr) throw new Error(dErr.message);

    refreshShop();
    return { id: id!, slug };
  });
}

export async function setProductPublished(id: string, published: boolean) {
  return run(async () => {
    const db = await admin();
    const { error } = await db.from("products").update({ published }).eq("id", id);
    if (error) throw new Error(error.message);
    refreshShop();
  });
}

export async function deleteProduct(id: string) {
  return run(async () => {
    const db = await admin();
    const { data: p } = await db.from("products").select("images").eq("id", id).maybeSingle();
    const { error } = await db.from("products").delete().eq("id", id);
    if (error) throw new Error(error.message);
    // Past orders keep their own copy of name and price, so they are unaffected.
    const paths = ((p?.images ?? []) as string[]).filter((u) => u.startsWith(IMAGE_PREFIX)).map((u) => decodeURIComponent(u.slice(IMAGE_PREFIX.length)));
    if (paths.length) await db.storage.from(PRODUCT_IMAGES_BUCKET).remove(paths);
    refreshShop();
  });
}

// ── Store settings ───────────────────────────────────────────────────────
export async function saveStoreSettings(s: BrandSettings) {
  return run(async () => {
    const db = await admin();
    const text = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);
    const money = (v: unknown) => {
      const n = Math.round(Number(v));
      if (!Number.isFinite(n) || n < 0 || n > 10_000_000) throw new Error("Amounts must be whole naira, 0 or more.");
      return n;
    };
    const email = text(s.email);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error("Enter a valid contact email.");
    const brand: BrandSettings = {
      email,
      phone: text(s.phone, 40),
      whatsapp: text(s.whatsapp, 20).replace(/[^\d]/g, ""),
      instagram: text(s.instagram, 60).replace(/^@/, ""),
      city: text(s.city, 80),
      freeShippingThreshold: money(s.freeShippingThreshold),
      shipping: {
        lagos: { label: text(s.shipping?.lagos?.label, 40) || "Lagos", fee: money(s.shipping?.lagos?.fee), eta: text(s.shipping?.lagos?.eta, 60) },
        outside: { label: text(s.shipping?.outside?.label, 40) || "Outside Lagos", fee: money(s.shipping?.outside?.fee), eta: text(s.shipping?.outside?.eta, 60) },
      },
    };
    const { error } = await db.from("store_settings").update({ brand }).eq("id", 1);
    if (error) throw new Error(error.message);
    refreshShop();
  });
}

// ── Inbox ────────────────────────────────────────────────────────────────
export async function setMessageHandled(id: number, handled: boolean) {
  return run(async () => {
    const db = await admin();
    const { error } = await db.from("contact_messages").update({ handled }).eq("id", id);
    if (error) throw new Error(error.message);
    revalidatePath("/admin", "layout");
  });
}
