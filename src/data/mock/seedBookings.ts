/**
 * DEMO occupancy: deterministic pseudo-random "other customers' bookings" per branch and day, so the
 * booking calendar shows realistic availability differences between branches. Replaced by the real
 * `bookings` table in the backend phase.
 */
import type { Interval } from "@/lib/domain/booking";

const H = 3_600_000;

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seedOccupancy(branchId: string, dayStart: number): Interval[] {
  const d = new Date(dayStart);
  const key = `${branchId}:${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const h = hash(key);
  const out: Interval[] = [];
  const blocks = 1 + (h % 3);
  for (let i = 0; i < blocks; i++) {
    const hh = hash(key + i);
    const startHour = 8 + (hh % 14);
    const len = 2 + (hh % 4);
    // Roughly one in five days on a branch is almost fully booked.
    out.push({ start: dayStart + startHour * H, end: dayStart + (startHour + len) * H });
  }
  if (h % 5 === 0) out.push({ start: dayStart + 6 * H, end: dayStart + 24 * H });
  return out;
}
