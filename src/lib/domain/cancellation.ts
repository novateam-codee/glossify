import type { CancellationPolicy } from "@/config/business";

const HOUR = 3_600_000;

export interface CancellationQuote {
  hoursBefore: number;
  deductionPct: number;
  deduction: number;
  refund: number;
  isNoShow: boolean;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Deduction percentage for a cancellation made `hoursBefore` hours before the appointment. */
export function deductionPctFor(hoursBefore: number, policy: CancellationPolicy): number {
  for (const tier of policy.tiers) {
    const applies = tier.exclusive ? hoursBefore > tier.minHoursBefore : hoursBefore >= tier.minHoursBefore;
    if (applies) return tier.deductionPct;
  }
  return policy.tiers[policy.tiers.length - 1]?.deductionPct ?? 0;
}

/**
 * Calculates deduction/refund. The percentage is always applied to the FULL paid price.
 * `isNoShow` overrides the time-based tiers.
 */
export function quoteCancellation(opts: {
  paidAmount: number;
  appointmentStart: number;
  now: number;
  policy: CancellationPolicy;
  isNoShow?: boolean;
}): CancellationQuote {
  const { paidAmount, appointmentStart, now, policy, isNoShow = false } = opts;
  const hoursBefore = (appointmentStart - now) / HOUR;
  const deductionPct = isNoShow ? policy.noShowDeductionPct : deductionPctFor(hoursBefore, policy);
  const deduction = round2((paidAmount * deductionPct) / 100);
  return { hoursBefore, deductionPct, deduction, refund: round2(paidAmount - deduction), isNoShow };
}

/** Customers can cancel only before the appointment starts. Afterwards it is a staff-marked no-show. */
export function canCustomerCancel(appointmentStart: number, now: number, status: string): boolean {
  return status === "confirmed" && now < appointmentStart;
}
