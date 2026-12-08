"use client";

import { ArrowLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Container } from "@/components/ui/layout";

const KEY = "glossify:trail";

function readTrail(): string[] {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/**
 * «Geri» bar shown on every inner page (not the homepage).
 * Keeps its own trail of visited pages and navigates to the previous one explicitly
 * (browser history back() could land on a blank cached page). Falls back to the homepage.
 */
export function BackBar() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const trail = readTrail();
    if (trail[trail.length - 1] === pathname) return;
    // Visiting a page that is already in the trail (browser back) trims the trail back to it.
    const i = trail.lastIndexOf(pathname);
    const next = i >= 0 ? trail.slice(0, i + 1) : [...trail, pathname].slice(-30);
    sessionStorage.setItem(KEY, JSON.stringify(next));
  }, [pathname]);

  if (pathname === "/") return null;

  const goBack = () => {
    const trail = readTrail();
    // drop current page, then pick the previous distinct one
    while (trail.length && trail[trail.length - 1] === pathname) trail.pop();
    const prev = trail.pop() ?? "/";
    sessionStorage.setItem(KEY, JSON.stringify(trail));
    router.push(prev);
  };

  return (
    <div className="border-b border-line bg-ink">
      <Container className="flex h-12 items-center">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-1.5 text-sm text-fg/90 transition-colors hover:border-gold hover:text-gold"
        >
          <ArrowLeft size={16} aria-hidden /> Geri
        </button>
      </Container>
    </div>
  );
}
