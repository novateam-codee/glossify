"use server";

import { createClient } from "@supabase/supabase-js";

function db() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export type FormResult = { ok: true } | { ok: false; error: string };

const GENERIC = "Göndərmək alınmadı. Bir az sonra yenidən cəhd edin.";

/** Contact form -> contact_messages (anyone may insert, only staff may read). Hidden "website" field is a honeypot. */
export async function sendContact(input: { name: string; phone: string; message: string; website?: string }): Promise<FormResult> {
  if (input.website) return { ok: true }; // bot: pretend success
  const name = input.name.trim();
  const phone = input.phone.trim();
  const message = input.message.trim();
  if (name.length < 2 || name.length > 120 || phone.length < 5 || phone.length > 30 || message.length < 10 || message.length > 2000) {
    return { ok: false, error: "Ad, telefon və mesajı düzgün doldurun." };
  }
  const { error } = await db().from("contact_messages").insert({ name, phone, message });
  return error ? { ok: false, error: GENERIC } : { ok: true };
}

/** Review form -> reviews as UNPUBLISHED; an admin must approve it before it appears on the site. */
export async function sendReview(input: { name: string; rating: number; text: string; website?: string }): Promise<FormResult> {
  if (input.website) return { ok: true };
  const name = input.name.trim();
  const text = input.text.trim();
  if (name.length < 2 || name.length > 80 || text.length < 10 || text.length > 1000 || !Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    return { ok: false, error: "Ad, qiymət və rəyi düzgün doldurun." };
  }
  const { error } = await db()
    .from("reviews")
    .insert({ id: `r-${crypto.randomUUID()}`, author_name: name, rating: input.rating, text, is_published: false, is_demo: false });
  return error ? { ok: false, error: GENERIC } : { ok: true };
}
