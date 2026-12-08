"use client";

import { useActionState, useState } from "react";
import { saveService, type SaveResult } from "./actions";

export interface SubOption {
  id: string;
  name: string;
  categoryName: string;
  kind: "car_wash" | "detailing";
}

export interface ServiceInitial {
  id: string;
  slug: string;
  kind: "car_wash" | "detailing";
  subcategoryId: string;
  name: string;
  description: string;
  features: string[];
  isPopular: boolean;
  isActive: boolean;
  imageUrl: string | null;
  prices: Record<string, { price: number; duration: number } | undefined>;
}

const f = "h-10 w-full rounded-lg border border-line bg-ink px-3 text-sm text-fg outline-none focus:border-gold";
const LABEL = { sedan: "Sedan", crossover: "Krossover", suv: "SUV" } as const;

export function ServiceForm({ subs, initial }: { subs: SubOption[]; initial?: ServiceInitial }) {
  const [state, action, pending] = useActionState<SaveResult, FormData>(saveService, {});
  const [kind, setKind] = useState<"car_wash" | "detailing">(initial?.kind ?? "car_wash");
  const options = subs.filter((s) => s.kind === kind);

  return (
    <form action={action} className="max-w-3xl space-y-5">
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <section className="rounded-xl border border-gold/50 bg-charcoal p-4">
        <h2 className="mb-3 text-base text-fg">Xidmət şəkli</h2>
        <div className="flex flex-wrap items-center gap-4">
          {initial?.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={initial.imageUrl} alt="" className="h-24 w-40 rounded-lg border border-line object-cover" />
          ) : (
            <div className="flex h-24 w-40 items-center justify-center rounded-lg border border-dashed border-line text-xs text-muted">
              Şəkil yoxdur
            </div>
          )}
          <div className="text-sm">
            <input
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="block text-sm text-fg file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-gold file:px-4 file:py-2 file:text-sm file:font-medium file:text-ink"
            />
            <p className="mt-2 text-xs text-muted">JPG, PNG və ya WebP, ən çox 3 MB. Seçdikdən sonra aşağıda «Yadda saxla» düyməsinə basın.</p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1 block text-muted">Ad</span>
          <input name="name" className={f} defaultValue={initial?.name} required maxLength={120} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted">Slug (ünvan)</span>
          <input name="slug" className={f} defaultValue={initial?.slug} required pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="xarici-yuma" />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted">Növ</span>
          <select name="kind" className={f} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            <option value="car_wash">Avtomobil yuma</option>
            <option value="detailing">Detailing</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted">Kateqoriya / alt kateqoriya</span>
          <select name="subcategory_id" className={f} defaultValue={initial?.subcategoryId} key={kind} required>
            {options.map((s) => (
              <option key={s.id} value={s.id}>{s.categoryName} · {s.name}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="block text-sm">
        <span className="mb-1 block text-muted">Təsvir</span>
        <textarea name="description" rows={3} className={f + " h-auto py-2"} defaultValue={initial?.description} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-muted">Daxildir (hər sətirdə bir maddə)</span>
        <textarea name="features" rows={4} className={f + " h-auto py-2"} defaultValue={initial?.features.join("\n")} />
      </label>

      <fieldset className="rounded-xl border border-line p-4">
        <legend className="px-2 text-sm text-muted">Qiymət (₼) və müddət (dəq.) — boş qoysanız həmin tip üçün xidmət tətbiq olunmur</legend>
        <div className="grid gap-4 md:grid-cols-3">
          {(["sedan", "crossover", "suv"] as const).map((c) => (
            <div key={c} className="space-y-2 text-sm">
              <p className="text-fg">{LABEL[c]}</p>
              <input name={`price_${c}`} type="number" min={0} step="0.01" placeholder="Qiymət" className={f} defaultValue={initial?.prices[c]?.price} />
              <input name={`duration_${c}`} type="number" min={1} step={1} placeholder="Müddət (dəq.)" className={f} defaultValue={initial?.prices[c]?.duration} />
            </div>
          ))}
        </div>
      </fieldset>

      <div className="flex gap-6 text-sm text-fg">
        <label className="flex items-center gap-2"><input type="checkbox" name="is_active" defaultChecked={initial?.isActive ?? true} /> Aktiv</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="is_popular" defaultChecked={initial?.isPopular ?? false} /> Populyar</label>
      </div>

      {state.error && <p role="alert" className="text-sm text-red-400">{state.error}</p>}
      <button disabled={pending} className="h-10 rounded-lg bg-gold px-5 text-sm text-ink disabled:opacity-60">
        {pending ? "Saxlanır…" : "Yadda saxla"}
      </button>
    </form>
  );
}
