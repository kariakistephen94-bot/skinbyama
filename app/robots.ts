import { siteUrl } from "@/lib/hosts";
import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl || "http://localhost:3000";
  return { rules: { userAgent: "*", allow: "/", disallow: ["/checkout", "/order/", "/api/"] }, sitemap: `${base}/sitemap.xml` };
}
