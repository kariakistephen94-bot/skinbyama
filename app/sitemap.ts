import { siteUrl } from "@/lib/hosts";
import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/commerce";
import { loadCatalog } from "@/lib/supabase/catalog";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await loadCatalog();
  const base = siteUrl || "http://localhost:3000";
  return [
    ...["", "/shop", "/about", "/brands", "/contact", "/faq", "/shipping"].map((p) => ({ url: `${base}${p}` })),
    ...getCategories().map((c) => ({ url: `${base}/shop/${c.slug}` })),
    ...getProducts().map((p) => ({ url: `${base}/product/${p.slug}` })),
  ];
}
