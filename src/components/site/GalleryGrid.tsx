"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { GalleryCategory, GalleryItem } from "@/types";
import { t } from "@/lib/i18n";
import { BeforeAfter } from "./BeforeAfter";

export function GalleryGrid({ items, categories }: { items: GalleryItem[]; categories: GalleryCategory[] }) {
  const [active, setActive] = useState<string>("all");
  const visible = active === "all" ? items : items.filter((i) => i.category === active);
  const tabs = [{ id: "all", name: t.common.allCategories }, ...categories];

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Qalereya kateqoriyaları">
        {tabs.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={active === c.id}
            onClick={() => setActive(c.id)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm transition-colors",
              active === c.id
                ? "border-gold bg-gold text-ink"
                : "border-line text-fg/85 hover:border-gold/60 hover:text-gold",
            )}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((i) => (
          <BeforeAfter key={i.id} item={i} />
        ))}
      </div>
    </div>
  );
}
