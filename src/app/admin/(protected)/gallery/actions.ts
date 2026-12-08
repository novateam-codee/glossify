"use server";

import { revalidatePath, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const IMG_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX = 3 * 1024 * 1024;

export interface GalleryResult {
  error?: string;
  ok?: boolean;
}

async function requireSuper() {
  const supabase = await createClient();
  const { data: me } = await supabase.from("staff").select("role").maybeSingle();
  return me?.role === "super_admin" ? supabase : null;
}

async function uploadOne(supabase: NonNullable<Awaited<ReturnType<typeof requireSuper>>>, id: string, side: string, file: File) {
  const ext = IMG_TYPES[file.type];
  if (!ext) return { error: "Şəkil JPG, PNG və ya WebP olmalıdır." };
  if (file.size > MAX) return { error: "Şəkil 3 MB-dan böyük ola bilməz." };
  const path = `gallery/${id}/${side}-${Date.now()}.${ext}`;
  const up = await supabase.storage.from("service-images").upload(path, file, { contentType: file.type, upsert: false });
  if (up.error) return { error: `Şəkil yüklənmədi: ${up.error.message}` };
  return { url: supabase.storage.from("service-images").getPublicUrl(path).data.publicUrl };
}

/** Adds a new before/after item (both images required). */
export async function createGalleryItem(_prev: GalleryResult, formData: FormData): Promise<GalleryResult> {
  const supabase = await requireSuper();
  if (!supabase) return { error: "Bu əməliyyat üçün icazəniz yoxdur." };
  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const before = formData.get("before");
  const after = formData.get("after");
  if (title.length < 2 || title.length > 120) return { error: "Başlıq 2–120 simvol olmalıdır." };
  if (!category) return { error: "Kateqoriya seçin." };
  if (!(before instanceof File) || before.size === 0 || !(after instanceof File) || after.size === 0) {
    return { error: "Həm “Əvvəl”, həm də “Sonra” şəkli seçin." };
  }
  const id = `g-${Date.now().toString(36)}`;
  const b = await uploadOne(supabase, id, "before", before);
  if ("error" in b) return { error: b.error };
  const a = await uploadOne(supabase, id, "after", after);
  if ("error" in a) return { error: a.error };
  const { error } = await supabase
    .from("gallery_items")
    .insert({ id, title, category, before_url: b.url, after_url: a.url, is_demo: false });
  if (error) return { error: "Yadda saxlanmadı." };
  updateTag("catalog");
  revalidatePath("/admin/gallery");
  return { ok: true };
}

/** Replaces the before or after image of an existing item. */
export async function replaceGalleryImage(_prev: GalleryResult, formData: FormData): Promise<GalleryResult> {
  const supabase = await requireSuper();
  if (!supabase) return { error: "Bu əməliyyat üçün icazəniz yoxdur." };
  const id = String(formData.get("id") ?? "");
  const side = String(formData.get("side") ?? "");
  const file = formData.get("image");
  if (!id || !["before", "after"].includes(side) || !(file instanceof File) || file.size === 0) return { error: "Şəkil seçin." };
  const r = await uploadOne(supabase, id, side, file);
  if ("error" in r) return { error: r.error };
  const patch = side === "before" ? { before_url: r.url, is_demo: false } : { after_url: r.url, is_demo: false };
  const { error } = await supabase.from("gallery_items").update(patch).eq("id", id);
  if (error) return { error: "Yadda saxlanmadı." };
  updateTag("catalog");
  revalidatePath("/admin/gallery");
  return { ok: true };
}

export async function deleteGalleryItem(formData: FormData): Promise<void> {
  const supabase = await requireSuper();
  if (!supabase) return;
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await supabase.from("gallery_items").delete().eq("id", id);
  updateTag("catalog");
  revalidatePath("/admin/gallery");
}
