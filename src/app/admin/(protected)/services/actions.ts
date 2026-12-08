"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const CATS = ["sedan", "crossover", "suv"] as const;
const IMG_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export interface SaveResult {
  error?: string;
  ok?: boolean;
}

/** Uploads or replaces only the image of one service (used by the quick uploader on the list). */
export async function uploadServiceImage(_prev: SaveResult, formData: FormData): Promise<SaveResult> {
  const supabase = await createClient();
  const { data: me } = await supabase.from("staff").select("role").maybeSingle();
  if (me?.role !== "super_admin") return { error: "Bu əməliyyat üçün icazəniz yoxdur." };
  const id = String(formData.get("id") ?? "");
  const file = formData.get("image");
  if (!id || !(file instanceof File) || file.size === 0) return { error: "Şəkil seçin." };
  const ext = IMG_TYPES[file.type];
  if (!ext) return { error: "Şəkil JPG, PNG və ya WebP olmalıdır." };
  if (file.size > 3 * 1024 * 1024) return { error: "Şəkil 3 MB-dan böyük ola bilməz." };
  const path = `${id}/${Date.now()}.${ext}`;
  const up = await supabase.storage.from("service-images").upload(path, file, { contentType: file.type, upsert: false });
  if (up.error) return { error: `Şəkil yüklənmədi: ${up.error.message}` };
  const url = supabase.storage.from("service-images").getPublicUrl(path).data.publicUrl;
  const { error } = await supabase.from("services").update({ image_url: url }).eq("id", id);
  if (error) return { error: "Şəkil yadda saxlanmadı." };
  updateTag("catalog");
  revalidatePath("/admin/services");
  return { ok: true };
}

/** Creates or updates a service with its per-vehicle-category prices/durations and optional image. RLS allows only super_admin; the audit trigger records changes. */
export async function saveService(_prev: SaveResult, formData: FormData): Promise<SaveResult> {
  const supabase = await createClient();
  const { data: me } = await supabase.from("staff").select("role").maybeSingle();
  if (me?.role !== "super_admin") return { error: "Bu əməliyyat üçün icazəniz yoxdur." };

  const existingId = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const description = String(formData.get("description") ?? "").trim();
  const kind = String(formData.get("kind") ?? "");
  const subcategoryId = String(formData.get("subcategory_id") ?? "");
  const features = String(formData.get("features") ?? "").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 12);
  const isPopular = formData.get("is_popular") === "on";
  const isActive = formData.get("is_active") === "on";

  if (name.length < 2 || name.length > 120) return { error: "Ad 2–120 simvol olmalıdır." };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return { error: "Slug yalnız kiçik latın hərfləri, rəqəm və tire ola bilər." };
  if (!["car_wash", "detailing"].includes(kind)) return { error: "Xidmət növü yanlışdır." };

  const { data: sub } = await supabase.from("service_subcategories").select("id, category_id").eq("id", subcategoryId).maybeSingle();
  if (!sub) return { error: "Alt kateqoriya seçin." };
  const { data: cat } = await supabase.from("service_categories").select("id, kind").eq("id", sub.category_id).maybeSingle();
  if (!cat || cat.kind !== kind) return { error: "Alt kateqoriya seçilmiş növə uyğun deyil." };

  const pricing: { vehicle_category: string; price: number; duration_min: number }[] = [];
  const clear: string[] = [];
  for (const c of CATS) {
    const p = String(formData.get(`price_${c}`) ?? "").trim();
    const d = String(formData.get(`duration_${c}`) ?? "").trim();
    if (!p && !d) {
      clear.push(c);
      continue;
    }
    const price = Number(p);
    const dur = Number(d);
    if (!Number.isFinite(price) || price < 0 || !Number.isInteger(dur) || dur <= 0) return { error: `${c}: qiymət və müddəti düzgün yazın (müddət tam dəqiqə).` };
    pricing.push({ vehicle_category: c, price, duration_min: dur });
  }
  if (pricing.length === 0) return { error: "Ən azı bir avtomobil tipi üçün qiymət və müddət daxil edin." };

  const id = existingId || `s-${slug}`.slice(0, 60);
  let imageUrl: string | undefined;
  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    const ext = IMG_TYPES[file.type];
    if (!ext) return { error: "Şəkil JPG, PNG və ya WebP olmalıdır." };
    if (file.size > 3 * 1024 * 1024) return { error: "Şəkil 3 MB-dan böyük ola bilməz." };
    const path = `${id}/${Date.now()}.${ext}`;
    const up = await supabase.storage.from("service-images").upload(path, file, { contentType: file.type, upsert: false });
    if (up.error) return { error: "Şəkil yüklənmədi." };
    imageUrl = supabase.storage.from("service-images").getPublicUrl(path).data.publicUrl;
  }

  const row = {
    id,
    slug,
    kind,
    category_id: sub.category_id,
    subcategory_id: sub.id,
    name,
    description,
    features,
    is_popular: isPopular,
    is_active: isActive,
    ...(imageUrl ? { image_url: imageUrl } : {}),
  };
  const { error } = existingId
    ? await supabase.from("services").update(row).eq("id", existingId)
    : await supabase.from("services").insert(row);
  if (error) return { error: error.message.includes("duplicate") ? "Bu slug artıq istifadə olunur." : "Yadda saxlanmadı." };

  const up = await supabase.from("service_pricing").upsert(pricing.map((p) => ({ service_id: id, ...p })), { onConflict: "service_id,vehicle_category" });
  if (up.error) return { error: "Qiymətlər yadda saxlanmadı." };
  if (clear.length) await supabase.from("service_pricing").delete().eq("service_id", id).in("vehicle_category", clear);

  if (!existingId) {
    const { data: branches } = await supabase.from("branches").select("id");
    if (branches?.length) await supabase.from("branch_services").insert(branches.map((b) => ({ branch_id: b.id, service_id: id })));
  }

  updateTag("catalog");
  revalidatePath("/admin/services");
  redirect("/admin/services");
}
