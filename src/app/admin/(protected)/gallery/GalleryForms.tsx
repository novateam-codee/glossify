"use client";

import { useActionState, useRef } from "react";
import { createGalleryItem, replaceGalleryImage, type GalleryResult } from "./actions";

const FILE =
  "w-full text-xs text-fg file:mr-2 file:cursor-pointer file:rounded-md file:border-0 file:bg-graphite file:px-3 file:py-1.5 file:text-xs file:text-fg";

export function NewGalleryForm({ categories }: { categories: { id: string; name: string }[] }) {
  const ref = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<GalleryResult, FormData>(async (prev, fd) => {
    const r = await createGalleryItem(prev, fd);
    if (r.ok) ref.current?.reset();
    return r;
  }, {});
  return (
    <form ref={ref} action={action} className="grid gap-4 rounded-lg border border-gold/40 bg-charcoal p-5 sm:grid-cols-2">
      <h2 className="font-display text-lg sm:col-span-2">Yeni əvvəl/sonra nümunəsi</h2>
      <label className="grid gap-1 text-sm">
        Başlıq
        <input name="title" required maxLength={120} placeholder="Məs: BMW X5 — keramik örtük" className="h-10 rounded-md border border-line bg-ink px-3" />
      </label>
      <label className="grid gap-1 text-sm">
        Kateqoriya
        <select name="category" required className="h-10 rounded-md border border-line bg-ink px-3">
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        “Əvvəl” şəkli
        <input name="before" type="file" required accept="image/jpeg,image/png,image/webp" className={FILE} />
      </label>
      <label className="grid gap-1 text-sm">
        “Sonra” şəkli
        <input name="after" type="file" required accept="image/jpeg,image/png,image/webp" className={FILE} />
      </label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button disabled={pending} className="h-10 rounded-md bg-gold px-5 text-sm font-medium text-ink disabled:opacity-60">
          {pending ? "Yüklənir…" : "Əlavə et"}
        </button>
        {state.error && <span role="alert" className="text-sm text-red-400">{state.error}</span>}
        {state.ok && <span className="text-sm text-ok">Əlavə olundu ✓</span>}
        <span className="ml-auto text-xs text-muted">JPG / PNG / WebP, hər biri ≤ 3 MB</span>
      </div>
    </form>
  );
}

export function ReplaceImage({ id, side, label }: { id: string; side: "before" | "after"; label: string }) {
  const [state, action, pending] = useActionState<GalleryResult, FormData>(replaceGalleryImage, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="side" value={side} />
      <input name="image" type="file" required accept="image/jpeg,image/png,image/webp" className={`${FILE} max-w-[12rem]`} aria-label={label} />
      <button disabled={pending} className="h-8 rounded-md border border-gold px-3 text-xs text-gold disabled:opacity-60">
        {pending ? "…" : label}
      </button>
      {state.error && <span role="alert" className="text-xs text-red-400">{state.error}</span>}
      {state.ok && <span className="text-xs text-ok">✓</span>}
    </form>
  );
}
