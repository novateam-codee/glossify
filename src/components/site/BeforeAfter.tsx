"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { DemoBadge } from "@/components/ui/badges";
import type { GalleryItem } from "@/types";

/** Draggable before/after comparison. Shows a visual placeholder until real photos are uploaded. */
export function BeforeAfter({ item }: { item: GalleryItem }) {
  const [pos, setPos] = useState(50);
  const id = useId();

  return (
    <figure className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-charcoal">
      <div className="relative aspect-[4/3] select-none overflow-hidden">
        {/* AFTER (full) */}
        {item.afterUrl ? (
          <Image src={item.afterUrl} alt={`${item.title} — sonra`} fill className="object-cover" sizes="(min-width:1024px) 33vw, 100vw" />
        ) : (
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-br from-gold/30 via-graphite to-charcoal"
            style={{ backgroundImage: "linear-gradient(115deg, rgba(255,255,255,0.12), transparent 40%), linear-gradient(135deg,#3a3320,#1d1e21 60%,#0a0a0b)" }}
          />
        )}
        {/* BEFORE (clipped) */}
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          {item.beforeUrl ? (
            <Image src={item.beforeUrl} alt={`${item.title} — əvvəl`} fill className="object-cover" sizes="(min-width:1024px) 33vw, 100vw" />
          ) : (
            <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-[#4a4a4d] to-[#26262a]" />
          )}
        </div>
        <span className="absolute left-3 top-3 rounded bg-ink/75 px-2 py-1 text-[11px] uppercase tracking-wider">Əvvəl</span>
        <span className="absolute right-3 top-3 rounded bg-ink/75 px-2 py-1 text-[11px] uppercase tracking-wider text-gold">Sonra</span>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 bg-gold" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 -ml-4 -mt-4 flex h-8 w-8 items-center justify-center rounded-full bg-gold text-xs text-ink">⇆</span>
        </div>
        <label htmlFor={id} className="sr-only">
          Əvvəl/sonra müqayisə
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <figcaption className="flex items-center justify-between gap-3 p-4">
        <span className="font-medium">{item.title}</span>
        {item.isDemo && <DemoBadge />}
      </figcaption>
    </figure>
  );
}
