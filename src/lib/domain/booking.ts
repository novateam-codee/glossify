const MIN = 60_000;

export interface Interval {
  start: number;
  end: number;
}

export interface Hold extends Interval {
  id: string;
  branchId: string;
  expiresAt: number;
}

export interface Slot extends Interval {
  available: boolean;
}

export const overlaps = (a: Interval, b: Interval) => a.start < b.end && a.end > b.start;

/** Holds past `expiresAt` no longer block anything (they are released automatically). */
export const activeHolds = <T extends Hold>(holds: T[], now: number) => holds.filter((h) => h.expiresAt > now);

/** Azerbaijan (Asia/Baku) is a fixed UTC+4 with no daylight saving; all business days are Baku days. */
export const BAKU_OFFSET_MS = 4 * 3_600_000;

/** Start (00:00 Baku time) of the Baku day containing `ts`, independent of the visitor's device timezone. */
export function startOfDay(ts: number): number {
  const DAY = 86_400_000;
  return Math.floor((ts + BAKU_OFFSET_MS) / DAY) * DAY - BAKU_OFFSET_MS;
}

/**
 * Builds the slot grid for one day on one detailing bay (open 24/7).
 * A slot is available only if [start, start + duration + buffer) overlaps no occupied interval
 * and starts at/after `now + minLead`. The bay is reserved for the full service duration.
 */
export function buildSlots(opts: {
  dayStart: number;
  durationMin: number;
  bufferMin: number;
  stepMin: number;
  occupied: Interval[];
  now: number;
  minLeadMin: number;
}): Slot[] {
  const { dayStart, durationMin, bufferMin, stepMin, occupied, now, minLeadMin } = opts;
  const slots: Slot[] = [];
  const earliest = now + minLeadMin * MIN;
  for (let m = 0; m < 24 * 60; m += stepMin) {
    const start = dayStart + m * MIN;
    const end = start + durationMin * MIN;
    const blocked = { start, end: end + bufferMin * MIN };
    const available = start >= earliest && !occupied.some((o) => overlaps(blocked, o));
    slots.push({ start, end, available });
  }
  return slots;
}

/** Final server-side style check right before a booking is confirmed. */
export function isSlotFree(opts: {
  start: number;
  durationMin: number;
  bufferMin: number;
  occupied: Interval[];
}): boolean {
  const blocked = { start: opts.start, end: opts.start + (opts.durationMin + opts.bufferMin) * MIN };
  return !opts.occupied.some((o) => overlaps(blocked, o));
}

/** Pads existing bookings with the buffer so the next job cannot start inside the cleaning window. */
export const withBuffer = (i: Interval, bufferMin: number): Interval => ({ start: i.start, end: i.end + bufferMin * MIN });

/** For "suggest alternatives": first available slots of other branches. */
export function firstAvailable(slots: Slot[], limit = 3): Slot[] {
  return slots.filter((s) => s.available).slice(0, limit);
}
