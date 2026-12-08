"use client";

import { useMemo, useState } from "react";
import { LinkButton } from "@/components/ui/Button";
import type { VehicleModel } from "@/data/mock/vehicles";
import { defaultSelection, type ModOption } from "@/lib/domain/configurator";
import { cn } from "@/lib/utils";
import { resolveLook } from "./CarModel";
import { CarSceneLazy } from "./CarSceneLoader";

/** Compact interactive 3D preview for the homepage (colour only); the full tool lives at /configurator. */
export function HomePreview({ model, catalog }: { model: VehicleModel; catalog: ModOption[] }) {
  const colors = catalog.filter((o) => o.group === "bodyColor" && o.enabled).slice(0, 6);
  const [colorId, setColorId] = useState(colors[0].id);
  const look = useMemo(() => resolveLook({ ...defaultSelection(catalog), bodyColor: colorId }, catalog), [catalog, colorId]);

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1.3fr_1fr]">
      <div className="h-[320px] overflow-hidden rounded-[var(--radius-card)] border border-line sm:h-[420px]">
        <CarSceneLazy model={model} category={model.category} look={look} compact autoRotate />
      </div>
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold">3D konfiqurator</p>
        <h2 className="font-display text-3xl sm:text-4xl">Avtomobilinizi quraşdırmadan əvvəl görün</h2>
        <p className="mt-4 text-muted">Rəngi seçin, modeli fırladın. Disk, spoyler, ton və daha çoxu tam konfiquratorda.</p>
        <div className="mt-6 flex flex-wrap gap-3" role="group" aria-label="Kuzov rəngi">
          {colors.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-label={c.name}
              aria-pressed={colorId === c.id}
              onClick={() => setColorId(c.id)}
              className={cn("h-9 w-9 rounded-full border-2 transition-transform hover:scale-110", colorId === c.id ? "border-gold" : "border-white/20")}
              style={{ background: c.hex }}
            />
          ))}
        </div>
        <LinkButton href="/configurator" size="lg" className="mt-8">Tam konfiqurator</LinkButton>
        <p className="mt-3 text-xs text-muted">Placeholder model. Real marka modelləri lisenziyalı fayllar əlavə olunduqca qoşulacaq.</p>
      </div>
    </div>
  );
}
