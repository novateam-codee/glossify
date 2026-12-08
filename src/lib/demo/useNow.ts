"use client";

import { useEffect, useState } from "react";

export { fmtTime, fmtDate, fmtDateTime } from "@/lib/time";

/**
 * Current time that is only available after mount (null on the server / first render), which keeps
 * prerendering deterministic. Re-renders every `intervalMs`.
 */
export function useNow(intervalMs = 10_000): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [intervalMs]);
  return now;
}

/** Wrapper so event handlers can read the clock without tripping the render-purity lint rule. */
export const nowMs = (): number => Date.now();
