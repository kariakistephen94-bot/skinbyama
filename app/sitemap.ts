import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/commerce";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return [
    ...["", "/shop", "/about", "/contact", "/faq", "/shipping"].map((p) => ({ url: `${base}${p}` })),
    ...getCategories().map((c) => ({ url: `${base}/shop/${c.slug}` })),
    ...getProducts().map((p) => ({ url: `${base}/product/${p.slug}` })),
  ];
}
