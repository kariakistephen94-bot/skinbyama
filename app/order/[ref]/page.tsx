import type { Metadata } from "next";
import { getOrder, type Order } from "@/lib/orders";
import { supabaseEnabled } from "@/lib/supabase/config";
import { OrderView } from "./OrderView";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ ref: string }> }) {
  const ref = decodeURIComponent((await params).ref);
  let saved: Order | null | undefined;
  if (supabaseEnabled) {
    try {
      saved = await getOrder(ref);
    } catch (e) {
      console.error("[order page]", e);
      saved = undefined; // fall back to the copy kept in this browser
    }
  }
  return <OrderView orderRef={ref} saved={saved} />;
}
