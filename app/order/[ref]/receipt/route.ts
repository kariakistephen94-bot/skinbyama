import { getOrder } from "@/lib/orders";
import { receiptPdf } from "@/lib/receipt";
import { loadCatalog } from "@/lib/supabase/catalog";

/** Downloads the PDF receipt of a paid order. Like the order page, it needs the order's unguessable reference. */
export async function GET(_req: Request, { params }: { params: Promise<{ ref: string }> }) {
  const ref = decodeURIComponent((await params).ref);
  const plain = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" };
  try {
    const order = await getOrder(ref);
    if (!order) return new Response("We couldn't find that order.", { status: 404, headers: plain });
    if (order.status !== "paid") return new Response("The receipt is available once the order has been paid.", { status: 409, headers: plain });
    await loadCatalog(); // current contact details
    return new Response(Buffer.from(await receiptPdf(order)), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="receipt-${order.ref}.pdf"`,
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch (e) {
    console.error("[receipt]", e);
    return new Response("We couldn't create your receipt just now. Please try again in a moment.", { status: 500, headers: plain });
  }
}
