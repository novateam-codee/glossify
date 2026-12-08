"use server";

import { createClient } from "@supabase/supabase-js";
import type { VehicleCategory } from "@/types";

/**
 * Public booking actions. They call SECURITY DEFINER Postgres functions that re-check everything
 * (price and duration come from the database, never from the browser; the exclusion constraint is the
 * final guard against double booking). Guest bookings: name + phone; real OTP accounts come later.
 */
function db() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const MESSAGES: Record<string, string> = {
  slot_taken: "Bu vaxt artıq tutulub. Zəhmət olmasa başqa vaxt seçin.",
  hold_expired: "Vaxtın saxlanma müddəti bitdi. Zəhmət olmasa yenidən seçin.",
  service_unavailable: "Bu xidmət seçilmiş filialda və ya avtomobil tipi üçün mövcud deyil.",
  out_of_range: "Seçilmiş vaxt rezervasiya üçün uyğun deyil.",
  policy_not_accepted: "Ləğv şərtlərini qəbul etməlisiniz.",
  bad_contact: "Ad və telefon nömrəsini düzgün daxil edin.",
  too_many_active: "Bu telefon nömrəsi ilə aktiv rezervasiya limiti aşılıb.",
  not_found: "Rezervasiya tapılmadı. Kod və telefonu yoxlayın.",
  not_cancellable: "Bu rezervasiya artıq ləğv edilə bilməz.",
  already_started: "Rezervasiya vaxtı başlayıb, ləğv etmək olmaz.",
  bad_request: "Sorğu düzgün deyil.",
};

function fail(message: string | undefined): { ok: false; error: string } {
  const key = Object.keys(MESSAGES).find((k) => message?.includes(k));
  return { ok: false, error: key ? MESSAGES[key] : "Əməliyyat alınmadı. Bir az sonra yenidən cəhd edin." };
}

export async function getBusy(branchIds: string[], dayStartMs: number) {
  const from = new Date(dayStartMs).toISOString();
  const to = new Date(dayStartMs + 86_400_000).toISOString();
  const out: Record<string, { start: number; end: number }[]> = {};
  await Promise.all(
    branchIds.slice(0, 6).map(async (id) => {
      const { data } = await db().rpc("get_busy", { p_branch: id, p_from: from, p_to: to, p_holder: "" });
      out[id] = (data ?? []).map((r: { starts_at: string; blocks_until: string }) => ({
        start: new Date(r.starts_at).getTime(),
        end: new Date(r.blocks_until).getTime(),
      }));
    }),
  );
  return out;
}

export async function placeHold(input: { branchId: string; serviceId: string; vehicle: VehicleCategory; startMs: number; holder: string }) {
  const { data, error } = await db().rpc("place_hold", {
    p_branch: input.branchId,
    p_service: input.serviceId,
    p_vehicle: input.vehicle,
    p_start: new Date(input.startMs).toISOString(),
    p_holder: input.holder,
  });
  if (error || !data?.[0]) return fail(error?.message);
  const r = data[0] as { hold_id: string; expires_at: string; price: number; duration_min: number };
  return { ok: true as const, holdId: r.hold_id, expiresAt: new Date(r.expires_at).getTime(), price: Number(r.price), durationMin: r.duration_min };
}

export async function releaseHold(holder: string) {
  await db().rpc("release_hold", { p_holder: holder });
}

export async function createBooking(input: { holdId: string; holder: string; name: string; phone: string; car: string; accepted: boolean }) {
  const { data, error } = await db().rpc("create_booking", {
    p_hold: input.holdId,
    p_holder: input.holder,
    p_name: input.name,
    p_phone: input.phone,
    p_car: input.car,
    p_accepted: input.accepted,
  });
  if (error || !data?.[0]) return fail(error?.message);
  return { ok: true as const, reference: (data[0] as { reference: string }).reference };
}

export interface BookingView {
  reference: string;
  branchId: string;
  serviceName: string;
  carLabel: string;
  startsAt: number;
  endsAt: number;
  price: number;
  status: string;
  deductionPct: number;
  deduction: number;
  refund: number;
  cancellation: { deductionPct: number; deduction: number; refund: number; noShow: boolean } | null;
}

export async function lookupBooking(reference: string, phone: string): Promise<{ ok: true; booking: BookingView } | { ok: false; error: string }> {
  const { data, error } = await db().rpc("lookup_booking", { p_reference: reference, p_phone: phone });
  const r = data?.[0];
  if (error || !r) return fail(error?.message ?? "not_found");
  return {
    ok: true,
    booking: {
      reference: r.reference,
      branchId: r.branch_id,
      serviceName: r.service_name,
      carLabel: r.car_label,
      startsAt: new Date(r.starts_at).getTime(),
      endsAt: new Date(r.ends_at).getTime(),
      price: Number(r.price),
      status: r.status,
      deductionPct: Number(r.deduction_pct),
      deduction: Number(r.deduction),
      refund: Number(r.refund),
      cancellation: r.cancellation
        ? {
            deductionPct: Number(r.cancellation.deductionPct),
            deduction: Number(r.cancellation.deduction),
            refund: Number(r.cancellation.refund),
            noShow: Boolean(r.cancellation.noShow),
          }
        : null,
    },
  };
}

export async function cancelBooking(reference: string, phone: string) {
  const { error } = await db().rpc("cancel_booking", { p_reference: reference, p_phone: phone });
  if (error) return fail(error.message);
  return { ok: true as const };
}
