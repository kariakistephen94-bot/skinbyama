import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { isEmail, str } from "@/lib/validate";

/** Stores enquiries in data/messages.json. Connect an email provider (Resend, Postmark…) here to forward them. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const msg = { name: str(b.name, 120), email: str(b.email, 200), topic: str(b.topic, 60), product: str(b.product, 120), message: str(b.message, 3000), at: new Date().toISOString() };
  if (!msg.name || !isEmail(msg.email) || msg.message.length < 5) return NextResponse.json({ error: "Please add your name, a valid email and a message." }, { status: 400 });
  const file = path.join(process.cwd(), "data", "messages.json");
  const list = JSON.parse(await fs.readFile(file, "utf8").catch(() => "[]"));
  list.push(msg);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(list, null, 2));
  return NextResponse.json({ ok: true });
}
