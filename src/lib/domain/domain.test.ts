import { describe, expect, it } from "vitest";
import { bookingSettings, cancellationPolicy, creditSettings, otpSettings } from "@/config/business";
import { mockServices } from "@/data/mock/services";
import { getMinPrice, getPricing } from "@/lib/pricing";
import { canCustomerCancel, deductionPctFor, quoteCancellation } from "./cancellation";
import { activeHolds, buildSlots, isSlotFree, overlaps, withBuffer } from "./booking";
import { advanceQueue, estimateStart, type Bay, type QueueEntry } from "./queue";
import { calculateInstallment } from "./credit";
import { issueOtp, normalizeAzPhone, verifyOtp } from "./otp";

const H = 3_600_000;
const MIN = 60_000;

describe("cancellation policy thresholds", () => {
  const p = cancellationPolicy;
  it("maps hours before appointment to the proposed tiers", () => {
    expect(deductionPctFor(48, p)).toBe(0);
    expect(deductionPctFor(24.01, p)).toBe(0);
    expect(deductionPctFor(24, p)).toBe(5); // exactly 24h falls in 12–24
    expect(deductionPctFor(12, p)).toBe(5);
    expect(deductionPctFor(11.99, p)).toBe(7);
    expect(deductionPctFor(2, p)).toBe(7);
    expect(deductionPctFor(1.99, p)).toBe(10);
    expect(deductionPctFor(0.1, p)).toBe(10);
  });

  it("calculates the spec example: 200 AZN at 7% -> deduction 14, refund 186", () => {
    const now = 1_000_000_000_000;
    const q = quoteCancellation({ paidAmount: 200, appointmentStart: now + 5 * H, now, policy: p });
    expect(q.deductionPct).toBe(7);
    expect(q.deduction).toBe(14);
    expect(q.refund).toBe(186);
  });

  it("applies the no-show percentage (20%) regardless of timing", () => {
    const now = 1_000_000_000_000;
    const q = quoteCancellation({ paidAmount: 200, appointmentStart: now - H, now, policy: p, isNoShow: true });
    expect(q.deductionPct).toBe(20);
    expect(q.refund).toBe(160);
  });

  it("is configurable: custom tiers change the result", () => {
    const custom = { ...p, tiers: [{ minHoursBefore: -Infinity, deductionPct: 3 }] };
    expect(quoteCancellation({ paidAmount: 100, appointmentStart: 10 * H, now: 0, policy: custom }).refund).toBe(97);
  });

  it("customers cannot cancel after start or non-confirmed bookings", () => {
    expect(canCustomerCancel(100, 50, "confirmed")).toBe(true);
    expect(canCustomerCancel(100, 150, "confirmed")).toBe(false);
    expect(canCustomerCancel(100, 50, "cancelled")).toBe(false);
  });
});

describe("pricing per vehicle category", () => {
  const svc = mockServices.find((s) => s.slug === "keramik-ortuk-1-il")!;
  it("returns separate price and duration per vehicle category", () => {
    expect(getPricing(svc, "sedan")).toEqual({ price: 400, durationMin: 240 });
    expect(getPricing(svc, "suv")?.price).toBeGreaterThan(getPricing(svc, "sedan")!.price);
  });
  it("min price is the lowest supported category", () => {
    expect(getMinPrice(svc)).toBe(400);
  });
  it("returns null for unsupported categories", () => {
    expect(getPricing({ ...svc, vehicleCategories: ["sedan"] }, "suv")).toBeNull();
  });
});

describe("detailing availability & double booking", () => {
  const now = new Date(2026, 11, 8, 8, 0).getTime();
  const dayStart = new Date(2026, 11, 9, 0, 0).getTime();
  const base = {
    dayStart,
    stepMin: bookingSettings.slotStepMin,
    bufferMin: bookingSettings.bufferMin,
    now,
    minLeadMin: bookingSettings.minLeadMinutes,
  };

  it("reserves the full duration: a 4h job cannot start 3h before another booking", () => {
    const booked = [{ start: dayStart + 12 * H, end: dayStart + 14 * H }];
    const slots = buildSlots({ ...base, durationMin: 240, occupied: booked });
    const at = (h: number) => slots.find((s) => s.start === dayStart + h * H)!;
    // 08:00 + 4h + 15m buffer = 12:15 overlaps the 12:00 booking -> blocked
    expect(at(8).available).toBe(false);
    expect(at(10).available).toBe(false); // runs straight into the booking
    expect(at(7).available).toBe(true); // 07:00–11:00 (+buffer 11:15) fits before 12:00
    expect(at(13).available).toBe(false); // starts inside the existing booking
    expect(at(14).available).toBe(true); // starts exactly when the booking ends
  });

  it("slot starting exactly at the end of another booking is free", () => {
    const booked = [{ start: dayStart + 10 * H, end: dayStart + 12 * H }];
    const slots = buildSlots({ ...base, durationMin: 60, occupied: [withBuffer(booked[0], 0)], bufferMin: 0 });
    expect(slots.find((s) => s.start === dayStart + 12 * H)!.available).toBe(true);
    expect(slots.find((s) => s.start === dayStart + 11 * H)!.available).toBe(false);
  });

  it("prevents double booking with the server-side style final check", () => {
    const occupied = [{ start: dayStart + 9 * H, end: dayStart + 11 * H }];
    expect(isSlotFree({ start: dayStart + 10 * H, durationMin: 60, bufferMin: 0, occupied })).toBe(false);
    expect(isSlotFree({ start: dayStart + 11 * H, durationMin: 60, bufferMin: 0, occupied })).toBe(true);
    expect(overlaps({ start: 0, end: 10 }, { start: 10, end: 20 })).toBe(false);
  });

  it("respects minimum lead time (past/near slots unavailable)", () => {
    const today = new Date(2026, 11, 8, 0, 0).getTime();
    const slots = buildSlots({ ...base, dayStart: today, durationMin: 60, occupied: [] });
    expect(slots.find((s) => s.start === today + 8 * H)!.available).toBe(false);
    expect(slots.find((s) => s.start === today + 9 * H)!.available).toBe(true);
  });

  it("holds block slots until they expire, then are released automatically", () => {
    const hold = { id: "h1", branchId: "b", start: dayStart + 9 * H, end: dayStart + 10 * H, expiresAt: now + 10 * MIN };
    expect(activeHolds([hold], now)).toHaveLength(1);
    expect(activeHolds([hold], now + 11 * MIN)).toHaveLength(0);
    const blocked = buildSlots({ ...base, durationMin: 60, bufferMin: 0, occupied: activeHolds([hold], now) });
    const released = buildSlots({ ...base, durationMin: 60, bufferMin: 0, occupied: activeHolds([hold], now + 11 * MIN) });
    expect(blocked.find((s) => s.start === dayStart + 9 * H)!.available).toBe(false);
    expect(released.find((s) => s.start === dayStart + 9 * H)!.available).toBe(true);
  });
});

describe("car wash live queue & bay availability", () => {
  const now = 1_000_000_000_000;
  const bay = (n: number, status: Bay["status"], endInMin?: number): Bay => ({
    id: `b${n}`,
    branchId: "br",
    number: n,
    status,
    current:
      status === "busy"
        ? { entryId: `e${n}`, vehicleLabel: "X", serviceName: "Y", startedAt: now - 5 * MIN, estEnd: now + (endInMin ?? 10) * MIN }
        : null,
  });
  const entry = (id: string, dur: number, createdAt: number, status: QueueEntry["status"] = "waiting"): QueueEntry => ({
    id,
    branchId: "br",
    serviceName: "S",
    durationMin: dur,
    vehicleLabel: "V",
    plate: "00-AA-000",
    phone: "+994500000000",
    status,
    createdAt,
    bayId: null,
  });

  it("zero wait when a bay is free", () => {
    const est = estimateStart([bay(1, "available"), bay(2, "busy")], [], 20, now)!;
    expect(est.waitMin).toBe(0);
    expect(est.bayId).toBe("b1");
  });

  it("waits for the earliest finishing bay when all are busy", () => {
    const est = estimateStart([bay(1, "busy", 30), bay(2, "busy", 12), bay(3, "busy", 20)], [], 15, now)!;
    expect(est.waitMin).toBe(12);
    expect(est.endAt).toBe(now + 27 * MIN);
  });

  it("accounts for vehicles already waiting", () => {
    const bays = [bay(1, "busy", 10), bay(2, "maintenance")];
    const est = estimateStart(bays, [entry("w1", 20, now - MIN)], 15, now)!;
    expect(est.waitMin).toBe(30); // bay1 free at 10, w1 takes 20 more
  });

  it("returns null when every bay is under maintenance", () => {
    expect(estimateStart([bay(1, "maintenance")], [], 10, now)).toBeNull();
  });

  it("advance: completes expired services and starts waiting entries in order", () => {
    const bays = [bay(1, "busy", -1), bay(2, "maintenance")];
    const entries = [entry("e1", 15, now - 20 * MIN, "in_service"), entry("w1", 15, now - 5 * MIN), entry("w2", 15, now - 4 * MIN)];
    entries[0].id = "e1";
    const out = advanceQueue(bays, entries, now);
    expect(out.entries.find((e) => e.id === "e1")!.status).toBe("completed");
    expect(out.entries.find((e) => e.id === "w1")!.status).toBe("in_service");
    expect(out.entries.find((e) => e.id === "w2")!.status).toBe("waiting");
    expect(out.bays[0].status).toBe("busy");
  });

  it("never starts a vehicle on a bay of a different branch", () => {
    const other: Bay = { ...bay(1, "available"), id: "x1", branchId: "other-branch" };
    const out = advanceQueue([other], [entry("w1", 10, now)], now);
    expect(out.entries[0].status).toBe("waiting");
    expect(out.bays[0].status).toBe("available");
  });

  it("maintenance bays never receive vehicles", () => {
    const out = advanceQueue([bay(1, "maintenance")], [entry("w1", 10, now)], now);
    expect(out.entries[0].status).toBe("waiting");
  });
});

describe("credit calculation", () => {
  const zero = { annualRatePct: creditSettings.annualRatePct, feePct: creditSettings.feePct };
  it("splits evenly at 0% placeholder terms", () => {
    const q = calculateInstallment(600, 6, zero);
    expect(q.monthly).toBe(100);
    expect(q.overpayment).toBe(0);
  });
  it("applies configured rate and fee", () => {
    const q = calculateInstallment(1200, 12, { annualRatePct: 12, feePct: 1 });
    expect(q.fee).toBe(12);
    expect(q.monthly).toBeGreaterThan(100);
    expect(q.overpayment).toBeGreaterThan(0);
  });
  it("rejects invalid input", () => {
    expect(() => calculateInstallment(0, 3, zero)).toThrow();
    expect(() => calculateInstallment(100, 0, zero)).toThrow();
  });
});

describe("phone normalisation & OTP rules", () => {
  it("normalises Azerbaijani mobile numbers", () => {
    expect(normalizeAzPhone("050 123 45 67")).toBe("+994501234567");
    expect(normalizeAzPhone("+994 55 123 45 67")).toBe("+994551234567");
    expect(normalizeAzPhone("12345")).toBeNull();
    expect(normalizeAzPhone("+994 20 123 45 67")).toBeNull();
  });

  const cfg = otpSettings;
  const t0 = 1_000_000_000_000;

  it("verifies a correct code and rejects after expiry", () => {
    const s = (issueOtp(null, "123456", t0, cfg) as { state: ReturnType<typeof Object> }).state as never;
    expect(verifyOtp(s, "123456", t0 + 1000, cfg).ok).toBe(true);
    const late = verifyOtp(s, "123456", t0 + (cfg.ttlSec + 1) * 1000, cfg);
    expect(late.ok === false && late.error).toBe("expired");
  });

  it("locks after max wrong attempts (brute-force protection)", () => {
    let state = (issueOtp(null, "123456", t0, cfg) as { state: never }).state as never;
    let last: ReturnType<typeof verifyOtp> | undefined;
    for (let i = 0; i < cfg.maxAttempts; i++) {
      last = verifyOtp(state, "000000", t0 + i, cfg);
      if (!last.ok && last.state) state = last.state as never;
    }
    expect(last && !last.ok && last.error).toBe("locked");
    const after = verifyOtp(state, "123456", t0 + 10, cfg);
    expect(after.ok).toBe(false); // even the correct code is refused while locked
  });

  it("enforces resend cooldown and resend limit", () => {
    const first = issueOtp(null, "111111", t0, cfg) as { state: never };
    const tooSoon = issueOtp(first.state, "222222", t0 + 5000, cfg);
    expect("error" in tooSoon && tooSoon.error).toBe("cooldown");
    let state = first.state;
    let now = t0;
    for (let i = 0; i < cfg.maxResends; i++) {
      now += (cfg.resendCooldownSec + 1) * 1000;
      state = (issueOtp(state, "333333", now, cfg) as { state: never }).state;
    }
    now += (cfg.resendCooldownSec + 1) * 1000;
    const blocked = issueOtp(state, "444444", now, cfg);
    expect("error" in blocked && blocked.error).toBe("too_many_sends");
  });
});
