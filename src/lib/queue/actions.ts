"use server";

import { createClient } from "@supabase/supabase-js";
import type { Bay, QueueEntry } from "@/lib/domain/queue";
import type { VehicleCategory } from "@/types";

function db() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const MESSAGES: Record<string, string> = {
  already_in_queue: "Bu telefon nömrəsi ilə artıq növbədəsiniz.",
  bad_contact: "Marka/model, dövlət nömrəsi və telefonu düzgün daxil edin.",
  service_unavailable: "Bu xidmət seçilmiş filialda mövcud deyil.",
  no_bay: "Bu filialda hazırda istifadə olunan yuma yeri yoxdur.",
  not_cancellable: "Növbə qeydi tapılmadı və ya artıq xidmət başlayıb.",
};

function fail(message: string | undefined) {
  const key = Object.keys(MESSAGES).find((k) => message?.includes(k));
  return { ok: false as const, error: key ? MESSAGES[key] : "Əməliyyat alınmadı. Bir az sonra yenidən cəhd edin." };
}

export interface QueueSnapshot {
  bays: Bay[];
  entries: QueueEntry[];
  /** Server clock (ms) so estimates do not depend on the visitor's device clock. */
  serverNow: number;
}

/** PII-free snapshot of every car-wash bay and the waiting list. */
export async function getQueueSnapshot(): Promise<QueueSnapshot | null> {
  const { data, error } = await db().rpc("get_queue_state");
  if (error || !data) return null;
  const bays: Bay[] = (data.bays as Array<Record<string, unknown>>).map((b) => ({
    id: b.id as string,
    branchId: b.branchId as string,
    number: b.number as number,
    status: b.status as Bay["status"],
    current: (b.current as Bay["current"]) ?? null,
  }));
  const entries: QueueEntry[] = (data.waiting as Array<Record<string, unknown>>).map((w) => ({
    id: w.id as string,
    branchId: w.branchId as string,
    serviceName: w.serviceName as string,
    durationMin: w.durationMin as number,
    vehicleLabel: w.vehicleLabel as string,
    plate: "",
    phone: "",
    status: "waiting",
    createdAt: w.createdAt as number,
    bayId: null,
  }));
  return { bays, entries, serverNow: data.now as number };
}

export async function joinQueue(input: {
  branchId: string;
  serviceId: string;
  vehicle: VehicleCategory;
  car: string;
  plate: string;
  phone: string;
  preferredBayId: string | null;
}) {
  const { data, error } = await db().rpc("join_queue", {
    p_branch: input.branchId,
    p_service: input.serviceId,
    p_vehicle: input.vehicle,
    p_car: input.car,
    p_plate: input.plate,
    p_phone: input.phone,
    p_pref_bay: input.preferredBayId,
  });
  const r = data?.[0] as { entry_id: string; status: string } | undefined;
  if (error || !r) return fail(error?.message);
  return { ok: true as const, entryId: r.entry_id, status: r.status as "waiting" | "in_service" };
}

export async function leaveQueue(entryId: string, phone: string) {
  const { error } = await db().rpc("leave_queue", { p_entry: entryId, p_phone: phone });
  return error ? fail(error.message) : { ok: true as const };
}
