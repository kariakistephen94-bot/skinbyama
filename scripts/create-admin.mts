/**
 * Creates a dashboard login, or gives an existing user admin access.
 *
 *   npm run admin:create -- owner@example.com 'a-long-password'
 *
 * Leave the password out to grant admin access to a user who already exists
 * (for example one invited from the Supabase dashboard).
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (read from .env.local).
 */
import { createClient } from "@supabase/supabase-js";

const [email, password] = process.argv.slice(2);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local first.");
  process.exit(1);
}
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Usage: npm run admin:create -- <email> [password]");
  process.exit(1);
}
if (password && password.length < 10) {
  console.error("Use a password of at least 10 characters.");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

async function findUser(address: string) {
  for (let page = 1; page < 50; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const hit = data.users.find((u) => u.email?.toLowerCase() === address.toLowerCase());
    if (hit || data.users.length < 200) return hit ?? null;
  }
  return null;
}

let user = await findUser(email);
if (!user) {
  if (!password) {
    console.error(`No user ${email} yet. Run again with a password to create one.`);
    process.exit(1);
  }
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  user = data.user;
  console.log(`Created ${email}.`);
} else if (password) {
  const { error } = await db.auth.admin.updateUserById(user.id, { password });
  if (error) throw error;
  console.log(`${email} already existed; password updated.`);
}

const { error } = await db.from("admin_users").upsert({ user_id: user!.id }, { onConflict: "user_id", ignoreDuplicates: true });
if (error) throw error;
console.log(`${email} can now sign in at /admin/login.`);
