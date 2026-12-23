import "server-only";
import { sessionSupabase } from "@/lib/supabase/server";
import { toProduct, type ProductRow } from "@/lib/supabase/rows";
import { startOfTodayUTC, type AdminCustomer, type AdminData, type AdminOrder, type OrderStatus, type StockRow } from "./shared";

interface OrderRow {
  ref: string;
  created_at: string;
  status: OrderStatus;
  customer_id: string | null;
  email: string;
  phone: string;
  first_name: string;
  last_name: string;
  address: string;
  city: string;
  state: string;
  notes: string;
  zone: "lagos" | "outside";
  subtotal: number;
  shipping: number;
  total: number;
  payment_method: string | null;
  order_lines: { id: number; product_id: string; variant_id: string; name: string; variant_label: string; category: string; quantity: number; unit_price: number; total: number }[];
}
interface CustomerRow {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  city: string;
  state: string;
  zone: "lagos" | "outside";
}

/** Who is signed in, and whether they are an admin (null when signed out). */
export async function currentAdmin() {
  const db = await sessionSupabase();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return null;
  const { data: isAdmin } = await db.rpc("is_admin");
  return { email: user.email ?? "", isAdmin: Boolean(isAdmin) };
}

/** Everything the dashboard shows, read as the signed-in admin (row level security applies). */
export async function loadLiveData(user: { email: string }): Promise<AdminData> {
  const db = await sessionSupabase();
  const [orders, customers, products, messages, subscribers] = await Promise.all([
    db.from("orders").select("*, order_lines(*)").order("created_at", { ascending: false }).limit(5000),
    db.from("customers").select("*").limit(10000),
    db.from("products").select("*, variants(*)").order("position").order("created_at", { ascending: false }),
    db.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(300),
    db.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }).limit(5000),
  ]);
  const error = orders.error ?? customers.error ?? products.error ?? messages.error ?? subscribers.error;
  if (error) throw new Error(`Dashboard data could not be read: ${error.message}`);

  const orderList: AdminOrder[] = (orders.data as OrderRow[]).map((o) => ({
    ref: o.ref,
    createdAt: o.created_at,
    status: o.status,
    customerId: o.customer_id ?? `email:${o.email}`,
    recipient: { name: `${o.first_name} ${o.last_name}`.trim(), phone: o.phone },
    lines: [...o.order_lines]
      .sort((a, b) => a.id - b.id)
      .map((l) => ({ productId: l.product_id, variantId: l.variant_id, name: l.name, category: l.category, variant: l.variant_label, quantity: l.quantity, unitPrice: l.unit_price, total: l.total })),
    subtotal: o.subtotal,
    shipping: o.shipping,
    total: o.total,
    payment: o.payment_method ?? "—",
    zone: o.zone,
    city: o.city,
    state: o.state,
    address: o.address,
    notes: o.notes || undefined,
  }));

  const firstOrder = new Map<string, string>();
  for (const o of orderList) firstOrder.set(o.customerId, o.createdAt); // newest first, so the last write is the earliest
  const customerList: AdminCustomer[] = (customers.data as CustomerRow[]).map((c) => ({
    id: c.id,
    name: `${c.first_name} ${c.last_name}`.trim() || c.email,
    email: c.email,
    phone: c.phone,
    city: c.city,
    state: c.state,
    zone: c.zone,
    firstOrderAt: firstOrder.get(c.id) ?? "",
  }));

  const stock: StockRow[] = (products.data as ProductRow[]).flatMap((r) => {
    const product = { ...toProduct(r), published: r.published };
    return [...(r.variants ?? [])]
      .sort((a, b) => a.position - b.position)
      .map((v) => ({ product, variant: v.label, variantId: v.id, price: v.price, stock: v.stock }));
  });

  return {
    mode: "live",
    today: startOfTodayUTC(),
    orders: orderList,
    customers: customerList,
    stock,
    messages: (messages.data ?? []).map((m) => ({ id: m.id, name: m.name, email: m.email, message: m.message, product: m.product, handled: m.handled, createdAt: m.created_at })),
    subscribers: (subscribers.data ?? []).map((s) => ({ email: s.email, createdAt: s.created_at })),
    user,
  };
}
