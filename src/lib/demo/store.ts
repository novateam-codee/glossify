"use client";

/**
 * DEMO STORE (front-end phase only). Persists to localStorage in the visitor's own browser so the
 * booking / queue / account flows can be exercised before the backend exists.
 * It is NOT secure and NOT shared between users. In the backend phase every action here is replaced
 * by a server call (Supabase + server-side validation); the UI components keep the same shape.
 */
import { useSyncExternalStore } from "react";
import { mockBranches } from "@/data/mock/branches";
import { advanceQueue, type Bay, type QueueEntry } from "@/lib/domain/queue";
import type { Hold } from "@/lib/domain/booking";
import type { OtpState } from "@/lib/domain/otp";
import type { VehicleCategory } from "@/types";

export interface DemoCar {
  id: string;
  brand: string;
  model: string;
  year: string;
  plate: string;
  category: VehicleCategory;
}

export interface DemoBooking {
  id: string;
  serviceId: string;
  serviceName: string;
  vehicle: VehicleCategory;
  carLabel: string;
  branchId: string;
  start: number;
  end: number;
  price: number;
  status: "confirmed" | "cancelled" | "completed" | "no_show";
  createdAt: number;
  paymentId: string;
  policyAcceptedAt: number;
  cancellation?: { at: number; reason: string; deductionPct: number; deduction: number; refund: number };
}

export interface DemoPayment {
  id: string;
  bookingId: string;
  amount: number;
  status: "succeeded" | "refunded" | "partially_refunded";
  createdAt: number;
}

export interface DemoRefund {
  id: string;
  paymentId: string;
  bookingId: string;
  amount: number;
  status: "pending" | "completed";
  createdAt: number;
}

export interface DemoCredit {
  id: string;
  serviceId: string;
  serviceName: string;
  amount: number;
  months: number;
  monthly: number;
  status: "submitted" | "under_review" | "approved" | "rejected";
  fullName: string;
  phone: string;
  createdAt: number;
}

export interface DemoState {
  loaded: boolean;
  session: { phone: string; name: string } | null;
  otpPhone: string | null;
  otp: OtpState | null;
  cars: DemoCar[];
  favorites: string[];
  bookings: DemoBooking[];
  payments: DemoPayment[];
  refunds: DemoRefund[];
  credits: DemoCredit[];
  holds: Hold[];
  bays: Bay[];
  entries: QueueEntry[];
}

const KEY = "glossify-demo-v2";
const MIN = 60_000;

const EMPTY: DemoState = {
  loaded: false,
  session: null,
  otpPhone: null,
  otp: null,
  cars: [],
  favorites: [],
  bookings: [],
  payments: [],
  refunds: [],
  credits: [],
  holds: [],
  bays: [],
  entries: [],
};

/** Seeds an illustrative live queue so every state (free / busy / maintenance / waiting) is visible. */
function seedQueue(now: number): { bays: Bay[]; entries: QueueEntry[] } {
  const bays: Bay[] = [];
  const entries: QueueEntry[] = [];
  const cars = [
    ["Toyota Camry", "Xarici yuma", 15],
    ["Hyundai Tucson", "Kompleks yuma", 45],
    ["BMW X5", "Premium kompleks", 70],
    ["Kia Sportage", "Xarici yuma", 18],
    ["Audi A6", "Daxili tozsoranla təmizlik", 22],
  ] as const;
  let ci = 0;
  // Per branch scenarios: [bay1, bay2, bay3]
  const scenarios: Array<Array<"free" | "busy" | "maint">> = [
    ["busy", "busy", "free"],
    ["busy", "busy", "busy"],
    ["free", "maint", "busy"],
  ];
  mockBranches.forEach((br, bi) => {
    scenarios[bi].forEach((kind, i) => {
      const id = `${br.id}-bay${i + 1}`;
      if (kind === "busy") {
        const [veh, svc, dur] = cars[ci++ % cars.length];
        const startedAt = now - Math.floor(dur * 0.4) * MIN;
        const eid = `seed-${id}`;
        entries.push({
          id: eid, branchId: br.id, serviceName: svc, durationMin: dur, vehicleLabel: veh,
          plate: "••-••-•••", phone: "", status: "in_service", createdAt: startedAt - 5 * MIN, bayId: id,
        });
        bays.push({
          id, branchId: br.id, number: i + 1, status: "busy",
          current: { entryId: eid, vehicleLabel: veh, serviceName: svc, startedAt, estEnd: startedAt + dur * MIN },
        });
      } else {
        bays.push({ id, branchId: br.id, number: i + 1, status: kind === "maint" ? "maintenance" : "available", current: null });
      }
    });
  });
  // Branch 2 is fully busy: add a couple of waiting vehicles
  entries.push(
    { id: "seed-w1", branchId: "br-2", serviceName: "Xarici yuma", durationMin: 15, vehicleLabel: "Mercedes C200", plate: "••-••-•••", phone: "", status: "waiting", createdAt: now - 3 * MIN, bayId: null },
    { id: "seed-w2", branchId: "br-2", serviceName: "Kompleks yuma", durationMin: 40, vehicleLabel: "VW Passat", plate: "••-••-•••", phone: "", status: "waiting", createdAt: now - 1 * MIN, bayId: null },
  );
  return { bays, entries };
}

let state: DemoState = EMPTY;
let initialised = false;
const listeners = new Set<() => void>();

function persist() {
  const { loaded: _l, ...rest } = state;
  void _l;
  try {
    localStorage.setItem(KEY, JSON.stringify(rest));
  } catch {
    /* storage full or blocked: demo continues in memory */
  }
}

function init() {
  if (initialised || typeof window === "undefined") return;
  initialised = true;
  let base: Partial<DemoState> = {};
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) base = JSON.parse(raw);
  } catch {
    /* ignore corrupt storage */
  }
  const now = Date.now();
  const q = base.bays?.length ? { bays: base.bays, entries: base.entries ?? [] } : seedQueue(now);
  const advanced = advanceQueue(q.bays, q.entries, now);
  state = { ...EMPTY, ...base, bays: advanced.bays, entries: advanced.entries, loaded: true };
  persist();
  window.addEventListener("storage", (e) => {
    if (e.key === KEY && e.newValue) {
      state = { ...EMPTY, ...JSON.parse(e.newValue), loaded: true };
      listeners.forEach((l) => l());
    }
  });
}

function set(updater: (s: DemoState) => DemoState) {
  state = updater(state);
  persist();
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  init();
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getSnapshot(): DemoState {
  init();
  return state;
}

export function useDemo(): DemoState {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

/** Mutations ---------------------------------------------------------------------------- */
export const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 9)}`;

export const demo = {
  update: set,
  tickQueue(now = Date.now()) {
    set((s) => {
      const out = advanceQueue(s.bays, s.entries, now);
      return { ...s, bays: out.bays, entries: out.entries };
    });
  },
  logout() {
    set((s) => ({ ...s, session: null, otp: null, otpPhone: null }));
  },
  reset() {
    localStorage.removeItem(KEY);
    initialised = false;
    state = EMPTY;
    init();
    listeners.forEach((l) => l());
  },
};

