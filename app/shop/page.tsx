import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/ShopView";

export const metadata: Metadata = {
  title: "Shop all",
  description: "Lotions, body creams, soaps, supplements, perfumes, deodorants and body sprays from different brands, with delivery across Nigeria.",
};

export default function ShopPage() {
  return (
    <Suspense>
      <ShopView />
    </Suspense>
  );
}
