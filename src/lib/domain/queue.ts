const MIN = 60_000;

export type BayStatus = "available" | "busy" | "maintenance";

export interface Bay {
  id: string;
  branchId: string;
  number: number;
  status: BayStatus;
  /** Present when busy. */
  current: { entryId: string; vehicleLabel: string; serviceName: string; startedAt: number; estEnd: number } | null;
}

export type EntryStatus = "waiting" | "in_service" | "completed" | "cancelled";

export interface QueueEntry {
  id: string;
  branchId: string;
  serviceName: string;
  durationMin: number;
  vehicleLabel: string;
  plate: string;
  phone: string;
  status: EntryStatus;
  createdAt: number;
  bayId: string | null;
  /** Set when the customer picked a specific free bay. */
  preferredBayId?: string | null;
}

/** Earliest time each usable bay becomes free (maintenance bays are excluded). */
function bayFreeTimes(bays: Bay[], now: number): { id: string; at: number }[] {
  return bays
    .filter((b) => b.status !== "maintenance")
    .map((b) => ({ id: b.id, at: b.status === "busy" && b.current ? Math.max(b.current.estEnd, now) : now }));
}

export interface WaitEstimate {
  bayId: string | null;
  startAt: number;
  endAt: number;
  waitMin: number;
}

/**
 * Estimates when a NEW vehicle (needing `durationMin`) would start, assuming waiting entries are
 * served in order on the earliest-free bay. Returns null when the branch has no usable bay.
 */
export function estimateStart(
  bays: Bay[],
  entries: QueueEntry[],
  durationMin: number,
  now: number,
): WaitEstimate | null {
  const free = bayFreeTimes(bays, now);
  if (free.length === 0) return null;
  const waiting = entries.filter((e) => e.status === "waiting").sort((a, b) => a.createdAt - b.createdAt);
  for (const e of waiting) {
    free.sort((a, b) => a.at - b.at);
    free[0].at += e.durationMin * MIN;
  }
  free.sort((a, b) => a.at - b.at);
  const slot = free[0];
  return {
    bayId: slot.id,
    startAt: slot.at,
    endAt: slot.at + durationMin * MIN,
    waitMin: Math.max(0, Math.ceil((slot.at - now) / MIN)),
  };
}

/**
 * Demo simulation of staff actions: completes services whose estimated end has passed, then starts
 * waiting entries on free bays in order. Pure — returns new arrays.
 */
export function advanceQueue(
  bays: Bay[],
  entries: QueueEntry[],
  now: number,
): { bays: Bay[]; entries: QueueEntry[] } {
  const nextBays = bays.map((b) => ({ ...b }));
  const nextEntries = entries.map((e) => ({ ...e }));

  for (const b of nextBays) {
    if (b.status === "busy" && b.current && b.current.estEnd <= now) {
      const e = nextEntries.find((x) => x.id === b.current!.entryId);
      if (e) e.status = "completed";
      b.status = "available";
      b.current = null;
    }
  }

  const waiting = nextEntries.filter((e) => e.status === "waiting").sort((a, b) => a.createdAt - b.createdAt);
  for (const e of waiting) {
    // A vehicle can only be served at bays of ITS OWN branch.
    const target =
      (e.preferredBayId &&
        nextBays.find((b) => b.id === e.preferredBayId && b.branchId === e.branchId && b.status === "available")) ||
      nextBays.find((b) => b.branchId === e.branchId && b.status === "available");
    if (!target) continue;
    target.status = "busy";
    target.current = {
      entryId: e.id,
      vehicleLabel: e.vehicleLabel,
      serviceName: e.serviceName,
      startedAt: now,
      estEnd: now + e.durationMin * MIN,
    };
    e.status = "in_service";
    e.bayId = target.id;
  }
  return { bays: nextBays, entries: nextEntries };
}

export const freeBays = (bays: Bay[]) => bays.filter((b) => b.status === "available");
