"use client";

import { Check, Copy, Info, RotateCw } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { DemoBadge } from "@/components/ui/badges";
import { Button, LinkButton } from "@/components/ui/Button";
import {
  GROUP_LABELS,
  decodeSelection,
  defaultSelection,
  encodeSelection,
  getAvailability,
  priceSelection,
  sanitizeSelection,
  type ModGroup,
  type ModOption,
  type Selection,
} from "@/lib/domain/configurator";
import type { VehicleBrand, VehicleModel } from "@/data/mock/vehicles";
import { nowMs } from "@/lib/demo/useNow";
import { formatPrice } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";
import { resolveLook } from "./CarModel";
import { CarSceneLazy } from "./CarSceneLoader";
import type { ViewPreset } from "./CarScene";

const field =
  "w-full rounded-lg border border-line bg-graphite px-3 py-2.5 text-sm text-fg focus:border-gold focus:outline-none";

const GROUPS: ModGroup[] = [
  "bodyColor", "wheelModel", "wheelColor", "headlight", "taillight", "frontBumper",
  "rearBumper", "spoiler", "mirrors", "tint", "bodyKit", "accessories",
];

const VIEWS: { name: ViewPreset["name"]; label: string }[] = [
  { name: "three-quarter", label: "3/4" },
  { name: "front", label: "Ön" },
  { name: "side", label: "Yan" },
  { name: "rear", label: "Arxa" },
  { name: "top", label: "Üst" },
];

function OptionButton({
  opt, selected, purchasable, reason, price, showSwatch, tipOpen, onToggleTip, onSelect,
}: {
  opt: ModOption; selected: boolean; purchasable: boolean; reason?: string; price: number;
  showSwatch: boolean; tipOpen: boolean; onToggleTip: () => void; onSelect: () => void;
}) {
  const tipId = useId();
  return (
    <div className="group relative">
      <button
        type="button"
        aria-pressed={selected}
        aria-disabled={!purchasable}
        aria-describedby={!purchasable ? tipId : undefined}
        onClick={purchasable ? onSelect : onToggleTip}
        onBlur={() => tipOpen && onToggleTip()}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
          purchasable ? "hover:border-gold/70" : "cursor-not-allowed opacity-45",
          selected ? "border-gold bg-gold/10" : "border-line",
        )}
      >
        {showSwatch && (
          <span aria-hidden className="h-6 w-6 shrink-0 rounded-full border border-white/20" style={{ background: opt.hex }} />
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate">{opt.name}</span>
          {opt.finish && <span className="text-xs text-muted">{{ gloss: "Parlaq", metallic: "Metallik", matte: "Mat" }[opt.finish]}</span>}
        </span>
        <span className="shrink-0 text-xs text-gold">{opt.isDefault ? "Daxil" : `+${formatPrice(price)}`}</span>
        {selected && <Check size={16} className="shrink-0 text-gold" aria-hidden />}
        {!purchasable && <Info size={16} className="shrink-0 text-muted" aria-hidden />}
      </button>
      {!purchasable && (
        <span
          id={tipId}
          role="tooltip"
          className={cn(
            "pointer-events-none absolute bottom-full left-0 right-0 z-20 mb-2 rounded-lg border border-gold/50 bg-graphite p-3 text-xs text-fg shadow-xl transition-opacity",
            tipOpen ? "visible opacity-100" : "invisible opacity-0 group-hover:visible group-hover:opacity-100",
          )}
        >
          <strong className="mb-1 block text-gold">Hazırda əlçatan deyil</strong>
          {reason}
        </span>
      )}
    </div>
  );
}

export function Configurator({
  brands, models, catalog,
}: { brands: VehicleBrand[]; models: VehicleModel[]; catalog: ModOption[] }) {
  const params = useSearchParams();

  const initialModel = models.find((m) => m.id === params.get("m")) ?? models.find((m) => m.id === "bmw-3") ?? models[0];
  const [modelId, setModelId] = useState(initialModel.id);
  const model = models.find((m) => m.id === modelId)!;
  const [year, setYear] = useState(() => {
    const y = Number(params.get("y"));
    return y >= initialModel.yearFrom && y <= initialModel.yearTo ? y : initialModel.yearTo;
  });
  const [selection, setSelection] = useState<Selection>(() =>
    sanitizeSelection(
      decodeSelection(params.get("c"), catalog) ?? defaultSelection(catalog),
      catalog,
      { modelId: initialModel.id, category: initialModel.category },
    ),
  );
  const [group, setGroup] = useState<ModGroup>("bodyColor");
  const [autoRotate, setAutoRotate] = useState(true);
  const [preset, setPreset] = useState<ViewPreset | null>(null);
  const [tipFor, setTipFor] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const vehicle = useMemo(() => ({ modelId: model.id, category: model.category }), [model]);
  const brand = brands.find((b) => b.id === model.brandId)!;
  const brandModels = models.filter((m) => m.brandId === brand.id);
  const years = Array.from({ length: model.yearTo - model.yearFrom + 1 }, (_, i) => model.yearTo - i);
  const look = useMemo(() => resolveLook(selection, catalog), [selection, catalog]);
  const { lines, total } = useMemo(() => priceSelection(selection, catalog, vehicle), [selection, catalog, vehicle]);

  const switchModel = (next: VehicleModel) => {
    setModelId(next.id);
    setYear(Math.min(Math.max(year, next.yearFrom), next.yearTo));
    setSelection((s) => sanitizeSelection(s, catalog, { modelId: next.id, category: next.category }));
    setTipFor(null);
  };

  const choose = (g: ModGroup, id: string) => {
    setSelection((s) => {
      if (g === "accessories") {
        return { ...s, accessories: s.accessories.includes(id) ? s.accessories.filter((x) => x !== id) : [...s.accessories, id] };
      }
      return { ...s, [g]: id };
    });
  };

  const isSelected = (g: ModGroup, id: string) => (g === "accessories" ? selection.accessories.includes(id) : selection[g] === id);

  const share = async () => {
    const url = new URL(window.location.href);
    url.search = new URLSearchParams({ m: model.id, y: String(year), c: encodeSelection(selection) }).toString();
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Linki kopyalayın:", url.toString());
    }
  };

  const options = catalog.filter((o) => o.group === group);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div className="space-y-4">
        <div className="relative h-[380px] overflow-hidden rounded-[var(--radius-card)] border border-line sm:h-[520px]">
          <CarSceneLazy
            model={model}
            category={model.category}
            look={look}
            autoRotate={autoRotate}
            preset={preset}
            onInteract={() => setAutoRotate(false)}
          />
          <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-2">
            <span className="pointer-events-auto rounded-full border border-gold/50 bg-ink/80 px-3 py-1 text-xs text-gold">
              {brand.name} {model.name} · {year}
            </span>
            {!model.assetUrl && (
              <span className="pointer-events-auto max-w-xs rounded-lg border border-line bg-ink/80 px-3 py-2 text-xs text-muted">
                Placeholder model ({t.vehicle[model.category]}). Bu avtomobilin lisenziyalı 3D faylı hələ əlavə olunmayıb.
              </span>
            )}
          </div>
          <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Kamera bucağı">
              {VIEWS.map((v) => (
                <button
                  key={v.name}
                  type="button"
                  onClick={() => { setAutoRotate(false); setPreset({ name: v.name, nonce: nowMs() }); }}
                  className="rounded-full border border-line bg-ink/80 px-3 py-1 text-xs hover:border-gold hover:text-gold"
                >
                  {v.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-pressed={autoRotate}
              onClick={() => setAutoRotate((v) => !v)}
              className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs", autoRotate ? "border-gold text-gold" : "border-line bg-ink/80")}
            >
              <RotateCw size={13} aria-hidden /> Avto-fırlanma
            </button>
          </div>
        </div>
        <p className="text-xs text-muted">Fırlatmaq üçün sürüşdürün, yaxınlaşdırmaq üçün sürüşdürmə təkəri və ya iki barmaqla çimdikləyin.</p>
      </div>

      <div className="space-y-5">
        <section className="rounded-[var(--radius-card)] border border-line bg-charcoal p-5">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="cf-brand" className="mb-1 block text-xs text-muted">Marka</label>
              <select id="cf-brand" className={field} value={brand.id} onChange={(e) => switchModel(models.find((m) => m.brandId === e.target.value)!)}>
                {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="cf-model" className="mb-1 block text-xs text-muted">Model</label>
              <select id="cf-model" className={field} value={model.id} onChange={(e) => switchModel(models.find((m) => m.id === e.target.value)!)}>
                {brandModels.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="cf-year" className="mb-1 block text-xs text-muted">İl</label>
              <select id="cf-year" className={field} value={year} onChange={(e) => setYear(Number(e.target.value))}>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
        </section>

        <section className="rounded-[var(--radius-card)] border border-line bg-charcoal p-5">
          <div role="tablist" aria-label="Modifikasiya qrupları" className="-mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-2">
            {GROUPS.map((g) => (
              <button
                key={g}
                role="tab"
                aria-selected={group === g}
                onClick={() => { setGroup(g); setTipFor(null); }}
                className={cn("shrink-0 rounded-full border px-3 py-1.5 text-xs", group === g ? "border-gold bg-gold text-ink" : "border-line hover:border-gold/60")}
              >
                {GROUP_LABELS[g]}
              </button>
            ))}
          </div>
          <div role="tabpanel" className="grid gap-2 sm:grid-cols-2">
            {options.map((o) => {
              const a = getAvailability(o, vehicle);
              const key = `${o.group}:${o.id}`;
              return (
                <OptionButton
                  key={key}
                  opt={o}
                  selected={isSelected(o.group, o.id)}
                  purchasable={o.isDefault ? true : a.purchasable}
                  reason={a.reason}
                  price={o.prices[model.category]}
                  showSwatch={Boolean(o.hex)}
                  tipOpen={tipFor === key}
                  onToggleTip={() => setTipFor((cur) => (cur === key ? null : key))}
                  onSelect={() => choose(o.group, o.id)}
                />
              );
            })}
          </div>
          {group === "accessories" && <p className="mt-3 text-xs text-muted">Bir neçə aksesuar seçmək olar.</p>}
        </section>

        <section className="rounded-[var(--radius-card)] border border-line bg-charcoal p-5" aria-live="polite">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl">Seçimləriniz</h2>
            <DemoBadge />
          </div>
          {lines.length === 0 ? (
            <p className="text-sm text-muted">Hələ dəyişiklik seçilməyib.</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {lines.map((l) => (
                <li key={`${l.group}:${l.optionId}`} className="flex justify-between gap-3">
                  <span><span className="text-muted">{GROUP_LABELS[l.group]}:</span> {l.name}</span>
                  <span className="shrink-0">{formatPrice(l.price)}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
            <span>Cəmi ({t.vehicle[model.category]})</span>
            <span className="font-display text-3xl text-gold">{formatPrice(total)}</span>
          </div>
          <p className="mt-2 text-xs text-muted">Qiymətlər demo xarakterlidir. Yalnız Glossify-ın quraşdıra bildiyi seçimlər alına bilər.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="outline" size="sm" onClick={share}>
              {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />} {copied ? "Kopyalandı" : "Linki kopyala"}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => { setSelection(defaultSelection(catalog)); setTipFor(null); }}>Sıfırla</Button>
            <LinkButton href="/contact" size="sm">Sifariş üçün əlaqə</LinkButton>
          </div>
        </section>
      </div>
    </div>
  );
}
