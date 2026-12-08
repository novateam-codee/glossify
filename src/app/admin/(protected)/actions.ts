"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/** Updates price / duration of one service for one vehicle category. RLS allows only super_admin; the audit trigger records the change. */
export async function updatePricing(formData: FormData) {
  const serviceId = String(formData.get("service_id") ?? "");
  const category = String(formData.get("vehicle_category") ?? "");
  const price = Number(formData.get("price"));
  const duration = Number(formData.get("duration_min"));
  if (!serviceId || !["sedan", "crossover", "suv"].includes(category)) return;
  if (!Number.isFinite(price) || price < 0 || !Number.isInteger(duration) || duration <= 0) return;
  const supabase = await createClient();
  await supabase
    .from("service_pricing")
    .update({ price, duration_min: duration })
    .eq("service_id", serviceId)
    .eq("vehicle_category", category);
  updateTag("catalog");
  revalidatePath("/admin/services");
}

/** Staff booking actions (cancel / no-show / complete). The database function re-checks the staff member's branch and applies the cancellation policy. */
export async function bookingAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const action = String(formData.get("action") ?? "");
  if (!id || !["cancel", "no_show", "complete"].includes(action)) return;
  const supabase = await createClient();
  await supabase.rpc("staff_booking_action", { p_id: id, p_action: action });
  revalidatePath("/admin/bookings");
}

export async function updateBranch(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const lat = Number(formData.get("lat"));
  const lng = Number(formData.get("lng"));
  if (!id || name.length < 2 || address.length < 2) return;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return;
  const supabase = await createClient();
  await supabase
    .from("branches")
    .update({
      name,
      address,
      phone,
      lat,
      lng,
      is_placeholder: formData.get("is_placeholder") === "on",
      is_active: formData.get("is_active") === "on",
    })
    .eq("id", id);
  updateTag("catalog");
  revalidatePath("/admin/branches");
}

export async function updateModification(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const grp = String(formData.get("grp") ?? "");
  const p = (k: string) => Number(formData.get(k));
  const prices = [p("price_sedan"), p("price_crossover"), p("price_suv")];
  if (!id || !grp || prices.some((x) => !Number.isFinite(x) || x < 0)) return;
  const enabled = formData.get("enabled") === "on";
  const reason = String(formData.get("unavailable_reason") ?? "").trim();
  const supabase = await createClient();
  await supabase
    .from("modifications")
    .update({
      price_sedan: prices[0],
      price_crossover: prices[1],
      price_suv: prices[2],
      enabled,
      unavailable_reason: enabled ? null : reason || "Hazırda mövcud deyil",
    })
    .eq("id", id)
    .eq("grp", grp);
  updateTag("catalog");
  revalidatePath("/admin/modifications");
}

export async function handleMessage(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("contact_messages").update({ is_handled: formData.get("handled") === "true" }).eq("id", id);
  revalidatePath("/admin/inbox");
}

export async function moderateReview(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("reviews").update({ is_published: formData.get("publish") === "true" }).eq("id", id);
  updateTag("catalog");
  revalidatePath("/admin/inbox");
}

export async function queueAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const action = String(formData.get("action") ?? "");
  if (!id || !["complete", "cancel"].includes(action)) return;
  const supabase = await createClient();
  await supabase.rpc("staff_queue_action", { p_entry: id, p_action: action });
  revalidatePath("/admin/queue");
}

export async function bayStatusAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !["available", "maintenance"].includes(status)) return;
  const supabase = await createClient();
  await supabase.rpc("staff_bay_status", { p_bay: id, p_status: status });
  revalidatePath("/admin/queue");
}

export async function toggleService(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const active = formData.get("active") === "true";
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("services").update({ is_active: active }).eq("id", id);
  updateTag("catalog");
  revalidatePath("/admin/services");
}
