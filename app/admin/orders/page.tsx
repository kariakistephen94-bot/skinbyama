import type { Metadata } from "next";
import { Suspense } from "react";
import { Orders } from "@/components/admin/Orders";

export const metadata: Metadata = { title: "Orders" };

export default function OrdersPage() {
  return (
    <Suspense>
      <Orders />
    </Suspense>
  );
}
