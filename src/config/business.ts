/**
 * Business rules — ALL values are configurable DEMO DEFAULTS. In the backend phase they live in
 * `system_settings` and are edited from the admin panel. Nothing here is a confirmed business decision.
 * The cancellation policy in particular must be legally reviewed (Azerbaijani consumer protection
 * + payment provider refund terms) before launch.
 */

export interface CancellationTier {
  /** Applies when the appointment is at least this many hours away (tiers sorted desc). */
  minHoursBefore: number;
  /** When true the tier applies only when hours > minHoursBefore (strictly "more than"). */
  exclusive?: boolean;
  deductionPct: number;
}

export interface CancellationPolicy {
  tiers: CancellationTier[];
  noShowDeductionPct: number;
}

export const cancellationPolicy: CancellationPolicy = {
  tiers: [
    { minHoursBefore: 24, exclusive: true, deductionPct: 0 }, // more than 24h
    { minHoursBefore: 12, deductionPct: 5 }, // 12–24h
    { minHoursBefore: 2, deductionPct: 7 }, // 2–12h
    { minHoursBefore: -Infinity, deductionPct: 10 }, // under 2h
  ],
  noShowDeductionPct: 20,
};

export const bookingSettings = {
  /** Slot grid step in minutes. */
  slotStepMin: 30,
  /** Cleaning / handover buffer after each detailing job. */
  bufferMin: 15,
  /** How long a slot is held during checkout. */
  holdMinutes: 10,
  /** Earliest bookable time from "now". */
  minLeadMinutes: 60,
  /** How many days ahead customers can book. */
  horizonDays: 14,
};

export const queueSettings = {
  /** How often the demo queue "advances" (simulating staff actions). */
  demoTickMs: 10_000,
};

export const creditSettings = {
  months: [3, 6, 12] as const,
  /** PLACEHOLDER: no bank selected, so no real rate/fee exists. */
  annualRatePct: 0,
  feePct: 0,
  minAmount: 100,
  isPlaceholder: true,
};

export const otpSettings = {
  codeLength: 6,
  ttlSec: 300,
  maxAttempts: 5,
  maxResends: 3,
  resendCooldownSec: 60,
  lockSec: 900,
};
