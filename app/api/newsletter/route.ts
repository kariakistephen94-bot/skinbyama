import { NextResponse } from "next/server";
import { isEmail } from "@/lib/validate";
import { supabaseEnabled } from "@/lib/supabase/config";
import { serviceSupabase } from "@/lib/supabase/server";

/** Saves the address to newsletter_subscribers when Supabase is connected (demo mode: validates only). */
export async function POST(req: Request) {
  const { email } = (await req.json().catch(() => null)) ?? {};
  if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (supabaseEnabled) {
    const { error } = await serviceSupabase()
      .from("newsletter_subscribers")
      .upsert({ email: email.trim().toLowerCase() }, { onConflict: "email", ignoreDuplicates: true });
    if (error) {
      console.error("[newsletter]", error.message);
      return NextResponse.json({ error: "We couldn't sign you up just now. Please try again in a moment." }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}
