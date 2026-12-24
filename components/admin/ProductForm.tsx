"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Plus, Trash2, X, AlertCircle, Star, Loader2 } from "lucide-react";
import { getBrands, getCategories } from "@/lib/commerce";
import type { CategorySlug, PackForm, Product } from "@/lib/types";
import type { AdminProduct } from "@/lib/admin/shared";
import { naira, cn } from "@/lib/format";
import { useDrafts } from "@/lib/admin/drafts";
import { useUI } from "@/lib/ui";
import { PackShot } from "@/components/product/PackShot";
import { browserSupabase } from "@/lib/supabase/client";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/config";
import { deleteProduct, saveProduct } from "@/app/admin/actions";
import { useAdminData } from "./AdminData";

const MAX_PHOTOS = 8;

const FORMS: { value: PackForm; label: string }[] = [
  { value: "pump", label: "Pump bottle" },
  { value: "jar", label: "Jar" },
  { value: "tub", label: "Tub" },
  { value: "tube", label: "Tube" },
  { value: "bar", label: "Bar" },
  { value: "flacon", label: "Perfume bottle" },
  { value: "mist", label: "Spray bottle" },
  { value: "stick", label: "Stick" },
];
/** Sensible starting pack shape per category. */
const DEFAULT_FORM: Partial<Record<CategorySlug, PackForm>> = {
  lotions: "pump",
  "body-creams": "jar",
  soaps: "bar",
  supplements: "tub",
  perfumes: "flacon",
  deodorants: "stick",
  "body-sprays": "mist",
};

interface SizeRow {
  key: number;
  id?: string; // existing size: keeps its id so past orders still match
  label: string;
  price: string;
  stock: string;
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");

function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: string; error?: string; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div className="min-w-0">
      <label htmlFor={htmlFor} className="mb-1.5 block text-[12px] tracking-wide text-ink">
        {label}
      </label>
      {children}
      {error ? <p className="mt-1.5 text-[12px] text-danger">{error}</p> : hint ? <p className="mt-1.5 text-[12px] text-clay">{hint}</p> : null}
    </div>
  );
}

export interface ProductFormInitial {
  product: AdminProduct;
  stock: Record<string, number>; // by variant id
}

/** Adds a product, or edits one when `initial` is given. Saves to Supabase in live mode; demo mode keeps it in memory. */
export function ProductForm({ onDone, initial }: { onDone: () => void; initial?: ProductFormInitial }) {
  const add = useDrafts((s) => s.add);
  const removeDraft = useDrafts((s) => s.remove);
  const drafts = useDrafts((s) => s.drafts);
  const notify = useUI((s) => s.notify);
  const router = useRouter();
  const { mode, stock: stockRows } = useAdminData();
  const live = mode === "live";
  const editing = initial?.product;
  const categories = getCategories();
  const fileRef = useRef<HTMLInputElement>(null);
  const fileMap = useRef(new Map<string, File>());
  const nextKey = useRef(100);

  const [name, setName] = useState(editing?.name ?? "");
  const [brand, setBrand] = useState(editing?.brand ?? "");
  const [category, setCategory] = useState<CategorySlug>(editing?.category ?? categories[0]?.slug ?? "lotions");
  const [summary, setSummary] = useState(editing?.summary ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [sizes, setSizes] = useState<SizeRow[]>(
    editing
      ? editing.variants.map((v, i) => ({ key: i + 1, id: v.id, label: v.label, price: String(v.price), stock: String(initial?.stock[v.id] ?? 0) }))
      : [{ key: 1, label: "", price: "", stock: "" }]
  );
  const [form, setForm] = useState<PackForm>(editing?.form ?? "pump");
  const [formTouched, setFormTouched] = useState(Boolean(editing));
  const [color, setColor] = useState(editing?.color ?? "#e9cfa6");
  const [accent, setAccent] = useState(editing?.accent ?? "#3b2410");
  const [tags, setTags] = useState<Product["tags"]>(editing?.tags ?? ["new"]);
  const [inStock, setInStock] = useState(editing?.inStock ?? true);
  const [published, setPublished] = useState(editing?.published ?? true);
  const [saving, setSaving] = useState(false);
  const [photos, setPhotos] = useState<string[]>(editing?.images ?? []);
  const [dragging, setDragging] = useState(false);
  const submitted = useRef(false);
  const photosRef = useRef<string[]>([]);
  photosRef.current = photos;
  // Free the in-memory previews if the form is closed without adding the product.
  useEffect(() => () => {
    if (!submitted.current || live) photosRef.current.forEach((u) => u.startsWith("blob:") && URL.revokeObjectURL(u));
  }, [live]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tried, setTried] = useState(false);

  // Follow the category's usual pack shape until the user picks one themselves.
  useEffect(() => {
    if (!formTouched) setForm(DEFAULT_FORM[category] ?? "jar");
  }, [category, formTouched]);

  const validate = () => {
    const e: Record<string, string> = {};
    const slug = slugify(name);
    if (!name.trim()) e.name = "Give the product a name.";
    else if (!slug) e.name = "Use letters or numbers in the name.";
    else if (!editing && [...stockRows.map((r) => r.product), ...drafts.map((d) => d.product)].some((p) => p.slug === slug)) e.name = "A product with this name already exists.";
    if (!summary.trim()) e.summary = "Add a one-line summary for the product card.";
    sizes.forEach((s, i) => {
      if (!s.label.trim()) e[`size-${i}`] = "Add a size, such as 250ml.";
      else if (!(Number(s.price) > 0)) e[`size-${i}`] = "Add a price above ₦0.";
      else if (s.stock !== "" && !(Number(s.stock) >= 0)) e[`size-${i}`] = "Stock can't be negative.";
    });
    const labels = sizes.map((s) => s.label.trim().toLowerCase()).filter(Boolean);
    if (new Set(labels).size !== labels.length) e.sizes = "Each size needs a different name.";
    return e;
  };

  useEffect(() => {
    if (tried) setErrors(validate());
  }, [name, summary, sizes, tried]); // eslint-disable-line react-hooks/exhaustive-deps

  const onPhotos = (list?: FileList | null) => {
    if (!list?.length) return;
    const room = MAX_PHOTOS - photos.length;
    const files = [...list];
    const ok = files.filter((f) => f.type.startsWith("image/") && f.size <= 8 * 1024 * 1024);
    const accepted = ok.slice(0, Math.max(0, room));
    const skipped = files.length - accepted.length;
    if (accepted.length)
      setPhotos((ps) => [
        ...ps,
        ...accepted.map((f) => {
          const u = URL.createObjectURL(f);
          fileMap.current.set(u, f);
          return u;
        }),
      ]);
    setErrors(({ photo: _p, ...rest }) =>
      skipped
        ? {
            ...rest,
            photo:
              ok.length > room
                ? `Up to ${MAX_PHOTOS} photos. ${skipped} not added.`
                : `${skipped} ${skipped === 1 ? "file was" : "files were"} not added. Use JPG, PNG or WebP images under 8MB.`,
          }
        : rest
    );
    if (fileRef.current) fileRef.current.value = "";
  };
  const removePhoto = (u: string) => {
    if (u.startsWith("blob:")) URL.revokeObjectURL(u);
    fileMap.current.delete(u);
    setPhotos((ps) => ps.filter((x) => x !== u));
    setErrors(({ photo: _p, ...rest }) => rest);
  };
  const makeCover = (u: string) => setPhotos((ps) => [u, ...ps.filter((x) => x !== u)]);


  /** Upload photos picked on this device to Supabase Storage; keep the ones already saved. */
  const uploadPhotos = async (slug: string) => {
    const out: string[] = [];
    for (const u of photos) {
      const file = fileMap.current.get(u);
      if (!file) {
        out.push(u);
        continue;
      }
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const path = `${slug || "product"}/${crypto.randomUUID()}.${ext}`;
      const bucket = browserSupabase().storage.from(PRODUCT_IMAGES_BUCKET);
      const { error } = await bucket.upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      if (error) throw new Error(`Photo upload failed: ${error.message}`);
      out.push(bucket.getPublicUrl(path).data.publicUrl);
    }
    return out;
  };

  const remove = async () => {
    if (!editing) return;
    if (!window.confirm(`Delete ${editing.name}? It is removed from the shop and the dashboard. Past orders keep their details. This can't be undone.`)) return;
    if (!live) {
      removeDraft(editing.id);
      notify(`${editing.name} removed (demo)`);
      return onDone();
    }
    setSaving(true);
    const res = await deleteProduct(editing.id);
    setSaving(false);
    if (!res.ok) return notify(`Couldn't delete: ${res.error}`);
    notify(`${editing.name} deleted`);
    router.refresh();
    onDone();
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (saving) return;
    setTried(true);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-add-product] [aria-invalid=true]")?.focus());
      return;
    }
    const slug = editing?.slug ?? slugify(name);
    if (live) {
      setSaving(true);
      try {
        const images = await uploadPhotos(slug);
        const res = await saveProduct({
          id: editing?.id,
          name,
          brand,
          category,
          summary,
          description,
          form,
          color,
          accent,
          tags,
          inStock,
          published,
          images,
          sizes: sizes.map((s) => ({ id: s.id, label: s.label, price: Number(s.price), stock: Number(s.stock) || 0 })),
        });
        if (!res.ok) throw new Error(res.error);
        submitted.current = true;
        notify(editing ? `${name.trim()} saved` : `${name.trim()} added${published ? " to the shop" : " (hidden from the shop)"}`);
        router.refresh();
        onDone();
      } catch (e) {
        setErrors((x) => ({ ...x, save: e instanceof Error ? e.message : String(e) }));
      } finally {
        setSaving(false);
      }
      return;
    }
    const variants = sizes.map((s, i) => ({ id: s.id ?? `${slugify(s.label) || "size"}-${i}`, label: s.label.trim(), price: Math.round(Number(s.price)) }));
    const product: AdminProduct = {
      id: editing?.id ?? `draft-${slug}`,
      published,
      slug,
      name: name.trim(),
      brand: brand.trim() || undefined,
      category,
      summary: summary.trim(),
      description: description.trim() || summary.trim(),
      variants,
      form,
      color,
      accent,
      images: photos.length ? photos : undefined,
      tags,
      inStock,
      createdAt: editing?.createdAt ?? new Date().toISOString().slice(0, 10),
    };
    submitted.current = true;
    add({ product, stock: Object.fromEntries(variants.map((v, i) => [v.id, Math.max(0, Math.round(Number(sizes[i].stock) || 0))])) });
    notify(`${product.name} ${editing ? "updated" : "added"} (demo, not saved)`);
    onDone();
  };

  const prices = sizes.map((s) => Number(s.price)).filter((n) => n > 0);
  const from = prices.length ? Math.min(...prices) : 0;

  return (
    <form onSubmit={submit} noValidate data-add-product className="space-y-7 text-[14px]">
      {!live && (
        <div className="flex gap-3 border border-gold/25 bg-gold/[0.06] p-3 text-[12px] leading-relaxed text-ink/80">
          <AlertCircle size={15} className="mt-0.5 shrink-0 text-sand" />
          <p>This is a demo. Changes show in this dashboard until the page reloads. They are not saved and do not appear in the shop.</p>
        </div>
      )}

      {/* Preview + photo */}
      <section className="grid grid-cols-[112px_minmax(0,1fr)] gap-4">
        <div className="relative aspect-[4/5] overflow-hidden bg-linen">
          {photos[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photos[0]} alt="Cover photo preview" className="h-full w-full object-cover" />
          ) : (
            <PackShot form={form} color={color} accent={accent} brand={brand} label={name || "New product"} className="h-full w-full" />
          )}
        </div>
        <div className="min-w-0 self-center">
          {brand && <p className="truncate text-[12px] text-clay">{brand}</p>}
          <p className="truncate text-[15px] text-espresso">{name || "New product"}</p>
          <p className="mt-0.5 line-clamp-2 text-[12px] text-clay">{summary || "Your one-line summary shows here."}</p>
          <p className="mt-2 text-[13px] text-espresso tabular-nums">{from ? `${prices.length > 1 ? "From " : ""}${naira(from)}` : "—"}</p>
          <p className="mt-2 text-[11px] text-clay">{photos.length ? `${photos.length} ${photos.length === 1 ? "photo" : "photos"} · first is the cover` : "No photos yet · the pack illustration is used"}</p>
        </div>
      </section>

      {/* Photos */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="eyebrow">Photos</h3>
          <span className="text-[11px] text-clay tabular-nums">{photos.length}/{MAX_PHOTOS}</span>
        </div>
        <ul
          className={cn("grid grid-cols-3 gap-2 sm:grid-cols-4", dragging && "outline outline-1 outline-offset-4 outline-sand")}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            onPhotos(e.dataTransfer.files);
          }}
        >
          {photos.map((u, i) => (
            <li key={u} className="group relative aspect-square overflow-hidden bg-linen">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u} alt={`Photo ${i + 1}${i === 0 ? ", cover" : ""}`} className="h-full w-full object-cover" />
              {i === 0 ? (
                <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-sand px-2 py-0.5 text-[10px] font-medium text-night"><Star size={10} fill="currentColor" /> Cover</span>
              ) : (
                <button
                  type="button"
                  onClick={() => makeCover(u)}
                  aria-label={`Make photo ${i + 1} the cover`}
                  className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-night/85 px-2 py-0.5 text-[10px] text-ink hover:text-sand"
                >
                  Set cover
                </button>
              )}
              <button
                type="button"
                onClick={() => removePhoto(u)}
                aria-label={`Remove photo ${i + 1}`}
                className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-night/85 text-ink hover:text-espresso"
              >
                <X size={14} />
              </button>
            </li>
          ))}
          {photos.length < MAX_PHOTOS && (
            <li className="aspect-square">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex h-full w-full flex-col items-center justify-center gap-1.5 border border-dashed border-espresso/25 text-[11px] text-clay transition-colors hover:border-sand hover:text-espresso"
              >
                <ImagePlus size={20} strokeWidth={1.5} />
                {photos.length ? "Add more" : "Add photos"}
              </button>
            </li>
          )}
        </ul>
        <input ref={fileRef} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} onChange={(e) => onPhotos(e.target.files)} />
        {errors.photo ? (
          <p className="mt-2 text-[12px] text-danger" role="alert">{errors.photo}</p>
        ) : (
          <p className="mt-2 text-[11px] text-clay">Optional. Pick several at once{" "}<span className="hidden sm:inline">or drag them here</span>. Up to {MAX_PHOTOS}, each under 8MB.{live ? " Uploaded when you save." : " Shown on this device only."}</p>
        )}
      </section>

      {/* Basics */}
      <section className="space-y-4">
        <h3 className="eyebrow">Details</h3>
        <Field label="Product name" htmlFor="ap-name" error={errors.name} hint={editing ? `Shop link: /product/${editing.slug}` : name ? `Shop link once published: /product/${slugify(name)}` : undefined}>
          <input id="ap-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-invalid={Boolean(errors.name)} className="field h-11" placeholder="As written on the pack" />
        </Field>
        <Field label="Brand" htmlFor="ap-brand" hint="The company that makes it. Shoppers can browse and search by brand.">
          <input id="ap-brand" list="ap-brands" value={brand} onChange={(e) => setBrand(e.target.value)} maxLength={60} className="field h-11" autoComplete="off" />
          <datalist id="ap-brands">
            {[...new Set([...getBrands().map((b) => b.name), ...stockRows.map((r) => r.product.brand ?? "")])].filter(Boolean).map((b) => <option key={b} value={b} />)}
          </datalist>
        </Field>
        <Field label="Category" htmlFor="ap-cat">
          <select id="ap-cat" value={category} onChange={(e) => setCategory(e.target.value as CategorySlug)} className="field h-11">
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Summary" htmlFor="ap-sum" error={errors.summary} hint={`${summary.length}/90 · shown on product cards`}>
          <input id="ap-sum" value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={90} aria-invalid={Boolean(errors.summary)} className="field h-11" placeholder="One line on what it is and how it feels" />
        </Field>
        <Field label="Description" htmlFor="ap-desc" hint="Optional. Describe texture, scent and when to use it. Only list ingredients or claims checked against the real pack.">
          <textarea id="ap-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={600} className="field h-auto py-3 leading-relaxed" />
        </Field>
      </section>

      {/* Sizes */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="eyebrow">Sizes and prices</h3>
        </div>
        <div className="hidden grid-cols-[minmax(0,1fr)_110px_80px_36px] gap-2 pb-1.5 text-[11px] text-clay sm:grid">
          <span>Size</span><span>Price (₦)</span><span>Stock</span><span />
        </div>
        <ul className="space-y-3 sm:space-y-2">
          {sizes.map((s, i) => (
            <li key={s.key}>
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_36px] gap-2 sm:grid-cols-[minmax(0,1fr)_110px_80px_36px]">
                <input
                  value={s.label}
                  onChange={(e) => setSizes((rows) => rows.map((r) => (r.key === s.key ? { ...r, label: e.target.value } : r)))}
                  placeholder="250ml"
                  aria-label={`Size ${i + 1} name`}
                  aria-invalid={Boolean(errors[`size-${i}`])}
                  maxLength={20}
                  className="field col-span-3 h-11 sm:col-span-1"
                />
                <input
                  value={s.price}
                  onChange={(e) => setSizes((rows) => rows.map((r) => (r.key === s.key ? { ...r, price: e.target.value.replace(/[^\d]/g, "") } : r)))}
                  inputMode="numeric"
                  placeholder="Price ₦"
                  aria-label={`Size ${i + 1} price in naira`}
                  className="field h-11 tabular-nums"
                />
                <input
                  value={s.stock}
                  onChange={(e) => setSizes((rows) => rows.map((r) => (r.key === s.key ? { ...r, stock: e.target.value.replace(/[^\d]/g, "") } : r)))}
                  inputMode="numeric"
                  placeholder="Stock"
                  aria-label={`Size ${i + 1} units in stock`}
                  className="field h-11 tabular-nums"
                />
                <button
                  type="button"
                  disabled={sizes.length === 1}
                  onClick={() => setSizes((rows) => rows.filter((r) => r.key !== s.key))}
                  aria-label={`Remove size ${i + 1}`}
                  className="grid h-11 w-9 place-items-center text-clay hover:text-espresso disabled:opacity-25"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              {errors[`size-${i}`] && <p className="mt-1 text-[12px] text-danger">{errors[`size-${i}`]}</p>}
            </li>
          ))}
        </ul>
        {errors.sizes && <p className="mt-2 text-[12px] text-danger">{errors.sizes}</p>}
        {sizes.length < 6 && (
          <button
            type="button"
            onClick={() => setSizes((rows) => [...rows, { key: nextKey.current++, label: "", price: "", stock: "" }])}
            className="mt-3 inline-flex items-center gap-1.5 text-[12px] text-sand hover:text-espresso"
          >
            <Plus size={14} /> Add another size
          </button>
        )}
      </section>

      {/* Look */}
      <section className="space-y-4">
        <h3 className="eyebrow">Pack illustration</h3>
        <p className="-mt-2 text-[12px] text-clay">Used when there is no photo.</p>
        <Field label="Pack shape" htmlFor="ap-form">
          <select
            id="ap-form"
            value={form}
            onChange={(e) => {
              setForm(e.target.value as PackForm);
              setFormTouched(true);
            }}
            className="field h-11"
          >
            {FORMS.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ["Pack colour", color, setColor],
              ["Cap and label", accent, setAccent],
            ] as const
          ).map(([label, value, set]) => (
            <label key={label} className="flex items-center gap-3 border border-espresso/15 bg-night/50 px-3 py-2.5 text-[12px] text-ink">
              <input type="color" value={value} onChange={(e) => set(e.target.value)} className="h-7 w-7 shrink-0 cursor-pointer rounded-full border-0 bg-transparent p-0" />
              {label}
            </label>
          ))}
        </div>
      </section>

      {/* Visibility */}
      <section className="space-y-3">
        <h3 className="eyebrow">Labels</h3>
        <div className="flex flex-wrap gap-2">
          {(["new", "bestseller", "featured"] as const).map((t) => {
            const on = tags.includes(t);
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setTags((ts) => (on ? ts.filter((x) => x !== t) : [...ts, t]))}
                className={cn("rounded-full border px-3.5 py-1.5 text-[12px] capitalize transition-colors", on ? "border-sand bg-sand text-night" : "border-espresso/20 text-clay")}
              >
                {t === "bestseller" ? "Bestseller" : t}
              </button>
            );
          })}
        </div>
        <label className="flex items-center justify-between gap-4 border border-espresso/15 px-4 py-3">
          <span>
            <span className="block text-ink">Show in the shop</span>
            <span className="text-[12px] text-clay">Off keeps it here in the dashboard only</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={published}
            onClick={() => setPublished((v) => !v)}
            className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", published ? "bg-sand" : "bg-espresso/20")}
          >
            <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-night transition-[left]", published ? "left-6" : "left-1")} />
          </button>
        </label>
        <label className="flex items-center justify-between gap-4 border border-espresso/15 px-4 py-3">
          <span>
            <span className="block text-ink">Available to buy</span>
            <span className="text-[12px] text-clay">Off shows it as out of stock</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={inStock}
            onClick={() => setInStock((v) => !v)}
            className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", inStock ? "bg-sand" : "bg-espresso/20")}
          >
            <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-night transition-[left]", inStock ? "left-6" : "left-1")} />
          </button>
        </label>
      </section>

      {editing && (live || drafts.some((d) => d.product.id === editing.id)) && (
        <button type="button" onClick={remove} disabled={saving} className="inline-flex items-center gap-1.5 text-[12px] text-danger hover:underline disabled:opacity-40">
          <Trash2 size={13} /> Delete product
        </button>
      )}
      {errors.save && <p role="alert" className="text-[13px] text-danger">{errors.save}</p>}

      <div className="sticky bottom-[calc(-1*(env(safe-area-inset-bottom)+24px))] -mx-5 -mb-[calc(env(safe-area-inset-bottom)+24px)] flex gap-3 border-t border-espresso/10 bg-cream px-5 pt-4 pb-[calc(env(safe-area-inset-bottom)+16px)] sm:-mx-6 sm:px-6">
        <button type="button" onClick={onDone} className="btn-ghost h-12 flex-1 text-[12px]">Cancel</button>
        <button type="submit" disabled={saving} className="btn-primary h-12 flex-[2] gap-2 text-[12px]">
          {saving && <Loader2 size={15} className="animate-spin" />}
          {editing ? "Save changes" : "Add product"}
        </button>
      </div>
    </form>
  );
}
