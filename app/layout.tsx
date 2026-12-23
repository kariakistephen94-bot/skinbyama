import { siteUrl } from "@/lib/hosts";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { Toaster } from "@/components/ui/Toaster";
import { QuickView } from "@/components/product/QuickView";
import { StoreChrome } from "@/components/layout/StoreChrome";
import { CatalogProvider } from "@/components/CatalogProvider";
import { loadCatalog } from "@/lib/supabase/catalog";
import { themeScript, THEME_COLORS } from "@/lib/theme";

// Self-hosted (latin subset, variable weights) so builds never depend on fetching from Google Fonts.
const cormorant = localFont({
  src: [
    { path: "./fonts/cormorant-garamond-normal.woff2", weight: "300 500", style: "normal" },
    { path: "./fonts/cormorant-garamond-italic.woff2", weight: "300 500", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
  fallback: ["Georgia", "serif"],
});
const manrope = localFont({
  src: "./fonts/manrope.woff2",
  weight: "200 800",
  variable: "--font-manrope",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl || "http://localhost:3000"),
  title: { default: "Skin by Ama — Body care & fragrance from Lagos", template: "%s · Skin by Ama" },
  description:
    "Lotions, body creams, soaps, perfumes, body mists and more from Skin by Ama, a body care and fragrance house in Lagos. Shop direct, with delivery across Nigeria.",
  openGraph: { type: "website", siteName: "Skin by Ama", images: ["/brand/og.png"] },
  icons: { icon: "/brand/icon.png" },
};

export const viewport: Viewport = { themeColor: THEME_COLORS.dark, viewportFit: "cover" };

/** Shop pages are rebuilt at most every 5 minutes; dashboard edits refresh them straight away. */
export const revalidate = 300;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const catalog = await loadCatalog();
  return (
    // The theme script sets data-theme on <html> before React hydrates.
    <html lang="en" className={`${cormorant.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">
        <CatalogProvider snapshot={catalog}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-cream focus:px-4 focus:py-2">
          Skip to content
        </a>
        <StoreChrome>
          <Header />
        </StoreChrome>
        <main id="main">{children}</main>
        <StoreChrome>
          <Footer />
          <CartDrawer />
          <SearchOverlay />
          <QuickView />
        </StoreChrome>
        <Toaster />
        </CatalogProvider>
      </body>
    </html>
  );
}
