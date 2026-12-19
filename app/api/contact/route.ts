import { NextResponse } from "next/server";
import { isEmail, str } from "@/lib/validate";

/** Demo mode: validates the message and confirms, but stores and sends nothing. Connect Resend / Postmark here. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const name = str(b.name, 120), email = str(b.email, 200), message = str(b.message, 3000);
  if (!name || !isEmail(email) || message.length < 5) return NextResponse.json({ error: "Please add your name, a valid email and a message." }, { status: 400 });
  return NextResponse.json({ ok: true });
}
