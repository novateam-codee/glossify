"use server";

import { revalidatePath, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { SETTING_DEFAULTS, type SettingKey } from "@/lib/data/settings";

const IMG_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const KEYS = Object.keys(SETTING_DEFAULTS) as SettingKey[];
const MAX_LEN = 600;

export interface SiteResult {
  error?: string;
  ok?: boolean;
}

/** Saves all editable site texts / contacts / banner. Empty value = back to the built-in default. */
export async function saveSiteSettings(_prev: SiteResult, formData: FormData): Promise<SiteResult> {
  const supabase = await createClient();
  const { data: me } = await supabase.from("staff").select("role").maybeSingle();
  if (me?.role !== "super_admin") return { error: "Bu əməliyyat üçün icazəniz yoxdur." };

  const rows: { id: string; value: string; updated_at: string }[] = [];
  const now = new Date().toISOString();
  for (const k of KEYS) {
    if (k === "hero_image_url") continue; // handled separately
    let v: string;
    if (k === "banner_enabled") v = formData.get(k) === "on" ? "true" : "false";
    else v = String(formData.get(k) ?? "").trim();
    if (v.length > MAX_LEN) return { error: `“${k}” çox uzundur (maks. ${MAX_LEN} simvol).` };
    if ((k === "banner_link" || ["instagram", "facebook", "tiktok"].includes(k)) && v && !/^https?:\/\//i.test(v)) {
      return { error: "Linklər http:// və ya https:// ilə başlamalıdır." };
    }
    rows.push({ id: k, value: v, updated_at: now });
  }

  const file = formData.get("hero_image");
  if (file instanceof File && file.size > 0) {
    const ext = IMG_TYPES[file.type];
    if (!ext) return { error: "Şəkil JPG, PNG və ya WebP olmalıdır." };
    if (file.size > 3 * 1024 * 1024) return { error: "Şəkil 3 MB-dan böyük ola bilməz." };
    const path = `site/hero-${Date.now()}.${ext}`;
    const up = await supabase.storage.from("service-images").upload(path, file, { contentType: file.type, upsert: false });
    if (up.error) return { error: `Şəkil yüklənmədi: ${up.error.message}` };
    rows.push({ id: "hero_image_url", value: supabase.storage.from("service-images").getPublicUrl(path).data.publicUrl, updated_at: now });
  } else if (formData.get("hero_image_reset") === "on") {
    rows.push({ id: "hero_image_url", value: "", updated_at: now });
  }

  const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "id" });
  if (error) return { error: "Yadda saxlanmadı." };
  updateTag("catalog");
  revalidatePath("/admin/site");
  return { ok: true };
}
