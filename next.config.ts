import type { NextConfig } from "next";

/** Product photos uploaded from the dashboard are served from Supabase Storage. */
const supabaseHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : null;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    formats: ["image/avif", "image/webp"],
    // Next refuses to optimise images from private addresses, so with a local Supabase (supabase start) serve them as they are.
    unoptimized: Boolean(supabaseHost && /^(127\.|localhost$|0\.0\.0\.0$|\[::1\]$)/.test(supabaseHost.hostname)),
    remotePatterns: supabaseHost
      ? [{ protocol: supabaseHost.protocol.replace(":", "") as "http" | "https", hostname: supabaseHost.hostname, port: supabaseHost.port, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  // Files the receipt PDF reads at run time.
  outputFileTracingIncludes: { "/order/[ref]/receipt": ["./lib/receipt-fonts/*.ttf", "./public/brand/logo-ink.png"] },
  experimental: { optimizePackageImports: ["lucide-react"] },
};
export default nextConfig;
