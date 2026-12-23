import { NextResponse } from "next/server";
import { isEmail, str } from "@/lib/validate";
import { supabaseEnabled } from "@/lib/supabase/config";
import { serviceSupabase } from "@/lib/supabase/server";

/**
 * Saves the message to contact_messages (read in the dashboard inbox) when Supabase is connected.
 * Demo mode validates only. To also be emailed, connect Resend / Postmark here.
 */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) ?? {};
  const name = str(b.name, 120), email = str(b.email, 200), message = str(b.message, 3000), topic = str(b.topic, 80), product = str(b.product, 120);
  if (!name || !isEmail(email) || message.length < 5) return NextResponse.json({ error: "Please add your name, a valid email and a message." }, { status: 400 });
  if (supabaseEnabled) {
    const { error } = await serviceSupabase()
      .from("contact_messages")
      .insert({ name, email, message: topic ? `[${topic}] ${message}` : message, product: product || null });
    if (error) {
      console.error("[contact]", error.message);
      return NextResponse.json({ error: "We couldn't send your message just now. Please try again in a moment." }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}
