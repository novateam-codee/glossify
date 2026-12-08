"use client";

import { useActionState } from "react";
import { uploadServiceImage, type SaveResult } from "./actions";

/** Quick image upload shown directly on the services list. */
export function ImageUploader({ serviceId, imageUrl }: { serviceId: string; imageUrl: string | null }) {
  const [state, action, pending] = useActionState<SaveResult, FormData>(uploadServiceImage, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="id" value={serviceId} />
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt="" className="h-14 w-24 rounded-md border border-line object-cover" />
      ) : (
        <div className="flex h-14 w-24 items-center justify-center rounded-md border border-dashed border-line text-[11px] text-muted">
          Şəkil yoxdur
        </div>
      )}
      <input
        name="image"
        type="file"
        required
        accept="image/jpeg,image/png,image/webp"
        className="max-w-[15rem] text-xs text-fg file:mr-2 file:cursor-pointer file:rounded-md file:border-0 file:bg-graphite file:px-3 file:py-1.5 file:text-xs file:text-fg"
      />
      <button disabled={pending} className="h-8 rounded-md bg-gold px-3 text-xs font-medium text-ink disabled:opacity-60">
        {pending ? "Yüklənir…" : "Şəkli yüklə"}
      </button>
      {state.error && <span role="alert" className="text-xs text-red-400">{state.error}</span>}
      {state.ok && <span className="text-xs text-ok">Yükləndi ✓</span>}
    </form>
  );
}
