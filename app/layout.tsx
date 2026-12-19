import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { Toaster } from "@/components/ui/Toaster";
import { QuickView } from "@/components/product/QuickView";
import { StoreChrome } from "@/components/layout/StoreChrome";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Skin by Ama — Body care & fragrance from Lagos", template: "%s · Skin by Ama" },
  description:
    "Lotions, body creams, soaps, perfumes, body mists and more from Skin by Ama, a body care and fragrance house in Lagos. Shop direct, with delivery across Nigeria.",
  openGraph: { type: "website", siteName: "Skin by Ama", images: ["/brand/og.png"] },
  icons: { icon: "/brand/icon.png" },
};

export const viewport: Viewport = { themeColor: "#1a0f07", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable}`}>
      <body className="min-h-dvh">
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
      </body>
    </html>
  );
}
