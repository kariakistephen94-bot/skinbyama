import { NextResponse } from "next/server";
import { isEmail } from "@/lib/validate";

/** Demo mode: validates the address and confirms, but stores nothing. Connect Mailchimp / Klaviyo / Brevo here. */
export async function POST(req: Request) {
  const { email } = await req.json().catch(() => ({}));
  if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  return NextResponse.json({ ok: true });
}
