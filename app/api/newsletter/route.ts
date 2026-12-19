import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { isEmail } from "@/lib/validate";

/** Stores sign-ups in data/subscribers.json. Swap for Mailchimp/Klaviyo/Brevo by replacing the write below. */
export async function POST(req: Request) {
  const { email } = await req.json().catch(() => ({}));
  if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  const file = path.join(process.cwd(), "data", "subscribers.json");
  const list: { email: string; at: string }[] = JSON.parse(await fs.readFile(file, "utf8").catch(() => "[]"));
  const clean = email.trim().toLowerCase();
  if (!list.some((s) => s.email === clean)) {
    list.push({ email: clean, at: new Date().toISOString() });
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify(list, null, 2));
  }
  return NextResponse.json({ ok: true });
}
