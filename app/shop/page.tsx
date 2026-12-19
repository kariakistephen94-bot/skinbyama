import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/ShopView";

export const metadata: Metadata = {
  title: "Shop all",
  description: "Shop the full Skin by Ama collection: lotions, body creams, soaps, supplements, perfumes, deodorants and body mists, with delivery across Nigeria.",
};

export default function ShopPage() {
  return (
    <Suspense>
      <ShopView />
    </Suspense>
  );
}
