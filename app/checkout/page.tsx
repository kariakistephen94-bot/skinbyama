import type { Metadata } from "next";
import { Checkout } from "@/components/cart/Checkout";
import { paystackEnabled } from "@/lib/paystack";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  return <Checkout paymentsEnabled={paystackEnabled()} />;
}
