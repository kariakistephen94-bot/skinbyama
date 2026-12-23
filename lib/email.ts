import "server-only";
import { brand } from "./catalog";
import { naira } from "./format";
import { adminHref, adminUrl, siteUrl } from "./hosts";
import type { Order } from "./orders";

/**
 * Order emails through Resend (https://resend.com). On when RESEND_API_KEY is set; without it nothing
 * is sent. A failed email is logged and never blocks an order or a payment.
 */
const API = (process.env.RESEND_BASE_URL || "https://api.resend.com").replace(/\/+$/, "");
const FROM = process.env.EMAIL_FROM || "Skin by Ama <orders@skinbyama.com>";
export const emailEnabled = () => Boolean(process.env.RESEND_API_KEY);

interface Email {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Resend sends one email per key (for 24 hours), so a repeated webhook can't email a shopper twice. */
  key: string;
}

async function send({ to, subject, html, text, key }: Email) {
  if (!emailEnabled()) return;
  for (let attempt = 1; ; attempt++) {
    let problem: string;
    try {
      const res = await fetch(`${API}/emails`, {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": key },
        body: JSON.stringify({ from: FROM, to: [to], subject, html, text, ...(brand.email ? { reply_to: brand.email } : {}) }),
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) return;
      problem = `${res.status} ${(await res.text()).slice(0, 300)}`;
      if (res.status < 500 && res.status !== 429) attempt = 2; // our mistake (key, domain, address): trying again won't help
    } catch (e) {
      problem = e instanceof Error ? e.message : String(e);
    }
    if (attempt >= 2) return console.error(`[email] "${key}" was not sent: ${problem}`);
    await new Promise((r) => setTimeout(r, 1500));
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const orderUrl = (o: Order) => `${siteUrl}/order/${o.ref}`;
export const receiptPath = (ref: string) => `/order/${ref}/receipt`;

function layout(o: Order, { title, intro, button }: { title: string; intro: string; button: { label: string; href: string } }) {
  const c = o.customer;
  const row = (l: string, r: string, strong = false) =>
    `<tr><td style="padding:6px 0;color:${strong ? "#24160b" : "#74593f"};${strong ? "font-weight:600" : ""}">${esc(l)}</td><td align="right" style="padding:6px 0;white-space:nowrap;${strong ? "font-weight:600" : ""}">${esc(r)}</td></tr>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#f7efe4;padding:32px 16px;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#24160b">
<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#fffbf5"><tr><td style="padding:32px">
<p style="margin:0 0 24px;font-size:13px;letter-spacing:3px;text-transform:uppercase;color:#8f6229">${esc(brand.name)}</p>
<h1 style="margin:0 0 12px;font-family:Georgia,serif;font-weight:400;font-size:28px;line-height:1.2">${esc(title)}</h1>
<p style="margin:0 0 24px">${esc(intro)}</p>
<p style="margin:0 0 28px"><a href="${esc(button.href)}" style="display:inline-block;background:#24160b;color:#fdf8f1;text-decoration:none;padding:13px 24px;font-size:13px">${esc(button.label)}</a></p>
<p style="margin:0 0 8px;font-size:13px;color:#74593f">Order ${esc(o.ref)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e6d8c4;font-size:14px">
${o.lines.map((l) => row(`${l.quantity} × ${l.name} (${l.variant})`, naira(l.total))).join("\n")}
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e6d8c4;font-size:14px">
${row("Subtotal", naira(o.subtotal))}${row("Delivery", o.shipping ? naira(o.shipping) : "Free")}${row("Total", naira(o.total), true)}
</table>
<p style="margin:24px 0 0;font-size:13px;color:#74593f">Delivering to ${esc(`${c.firstName} ${c.lastName}, ${c.address}, ${c.city}, ${c.state}`)}</p>
</td></tr></table></body></html>`;
  const text = [
    title,
    "",
    intro,
    "",
    `${button.label}: ${button.href}`,
    "",
    `Order ${o.ref}`,
    ...o.lines.map((l) => `${l.quantity} x ${l.name} (${l.variant}): ${naira(l.total)}`),
    `Delivery: ${o.shipping ? naira(o.shipping) : "Free"}`,
    `Total: ${naira(o.total)}`,
    "",
    `Delivering to ${c.firstName} ${c.lastName}, ${c.address}, ${c.city}, ${c.state}`,
  ].join("\n");
  return { html, text };
}

/** Tells the store about an order, when ORDER_NOTIFY_EMAIL is set. */
function notifyStore(o: Order, paid: boolean) {
  const to = process.env.ORDER_NOTIFY_EMAIL;
  if (!to) return;
  const c = o.customer;
  return send({
    to,
    subject: `${paid ? "Paid order" : "New order, awaiting payment"}: ${o.ref} (${naira(o.total)})`,
    ...layout(o, {
      title: paid ? "An order has been paid" : "New order, awaiting payment",
      intro: `${c.firstName} ${c.lastName}, ${c.phone}, ${c.email}.${c.notes ? ` Notes: ${c.notes}` : ""} ${paid ? "It's ready to pack and ship." : "Contact them with payment details."}`,
      button: { label: "Open in the dashboard", href: `${adminUrl || siteUrl}${adminHref(`/admin/orders?open=${o.ref}`, Boolean(adminUrl))}` },
    }),
    key: `store-${paid ? "paid" : "placed"}/${o.ref}`,
  });
}

/** Order placed while online payment is off: the store will get in touch about paying. */
export async function sendOrderReceived(o: Order) {
  await Promise.all([
    send({
      to: o.customer.email,
      subject: `We've received your order ${o.ref}`,
      ...layout(o, {
        title: `Thank you, ${o.customer.firstName}.`,
        intro: "We've received your order. We'll contact you shortly by phone or email with payment details and delivery timing. Nothing has been charged yet.",
        button: { label: "View your order", href: orderUrl(o) },
      }),
      key: `order-placed/${o.ref}`,
    }),
    notifyStore(o, false),
  ]);
}

/** Payment confirmed, by Paystack or by the store. */
export async function sendPaymentConfirmed(o: Order) {
  await Promise.all([
    send({
      to: o.customer.email,
      subject: `Payment confirmed for order ${o.ref}`,
      ...layout(o, {
        title: `Thank you, ${o.customer.firstName}.`,
        intro: "Your payment was successful and your order is confirmed. We'll be in touch when it's on its way.",
        button: { label: "Download your receipt", href: `${siteUrl}${receiptPath(o.ref)}` },
      }),
      key: `order-paid/${o.ref}`,
    }),
    notifyStore(o, true),
  ]);
}
