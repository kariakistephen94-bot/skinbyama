import "server-only";

/** Paystack (NGN card / transfer / USSD). Enabled when PAYSTACK_SECRET_KEY is set. */
const SECRET = process.env.PAYSTACK_SECRET_KEY;
export const paystackEnabled = () => Boolean(SECRET);

export async function initializeTransaction(opts: { email: string; amountNaira: number; reference: string; callbackUrl: string; metadata?: Record<string, unknown> }) {
  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: { Authorization: `Bearer ${SECRET}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: opts.email,
      amount: Math.round(opts.amountNaira * 100), // kobo
      currency: "NGN",
      reference: opts.reference,
      callback_url: opts.callbackUrl,
      metadata: opts.metadata,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.status) throw new Error(data.message ?? "Could not start payment");
  return data.data as { authorization_url: string; access_code: string; reference: string };
}

export async function verifyTransaction(reference: string) {
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${SECRET}` },
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok || !data.status) throw new Error(data.message ?? "Could not verify payment");
  return data.data as { status: string; amount: number; currency: string; channel: string; paid_at: string; reference: string };
}
