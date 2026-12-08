"use client";

import { useActionState } from "react";
import type { SiteSettings } from "@/lib/data/settings";
import { saveSiteSettings, type SiteResult } from "./actions";

const input = "h-10 w-full rounded-md border border-line bg-ink px-3 text-sm";
const area = "w-full rounded-md border border-line bg-ink px-3 py-2 text-sm";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 text-sm">
      <span>{label}</span>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 rounded-lg border border-line bg-charcoal p-5 sm:grid-cols-2">
      <h2 className="font-display text-lg sm:col-span-2">{title}</h2>
      {children}
    </section>
  );
}

export function SiteForm({ s }: { s: SiteSettings }) {
  const [state, action, pending] = useActionState<SiteResult, FormData>(saveSiteSettings, {});
  return (
    <form action={action} className="space-y-6">
      <Card title="Ana səhifə — əsas banner (hero)">
        <Field label="Kiçik üst yazı">
          <input name="hero_eyebrow" defaultValue={s.hero_eyebrow} className={input} />
        </Field>
        <Field label="Başlıq">
          <input name="hero_title" defaultValue={s.hero_title} className={input} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Mətn">
            <textarea name="hero_text" rows={3} defaultValue={s.hero_text} className={area} />
          </Field>
        </div>
        <Field label="1-ci düymə mətni (→ Xidmətlər)">
          <input name="hero_cta_primary" defaultValue={s.hero_cta_primary} className={input} />
        </Field>
        <Field label="2-ci düymə mətni (→ 3D konfiqurator)">
          <input name="hero_cta_secondary" defaultValue={s.hero_cta_secondary} className={input} />
        </Field>
        <div className="sm:col-span-2 grid gap-3">
          <p className="text-sm">Banner şəkli (sağ tərəfdə görünür)</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.hero_image_url} alt="" className="aspect-[16/7] w-full max-w-md rounded-md border border-line object-cover" />
          <input
            name="hero_image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="text-xs file:mr-2 file:cursor-pointer file:rounded-md file:border-0 file:bg-graphite file:px-3 file:py-1.5 file:text-xs file:text-fg"
          />
          <label className="flex items-center gap-2 text-xs text-muted">
            <input type="checkbox" name="hero_image_reset" /> İlkin şəkilə qaytar
          </label>
        </div>
      </Card>

      <Card title="Üst bildiriş zolağı (sarı)">
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" name="banner_enabled" defaultChecked={s.banner_enabled === "true"} /> Zolaq göstərilsin
        </label>
        <div className="sm:col-span-2">
          <Field label="Mətn" hint="Məs: Bu həftə keramik örtüyə 15% endirim!">
            <input name="banner_text" defaultValue={s.banner_text} className={input} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Link (istəyə görə)" hint="Doldursanız, zolağa basanda bu ünvana keçir.">
            <input name="banner_link" defaultValue={s.banner_link} placeholder="https://…" className={input} />
          </Field>
        </div>
      </Card>

      <Card title="Əlaqə məlumatları">
        <Field label="Telefon">
          <input name="phone" defaultValue={s.phone} className={input} />
        </Field>
        <Field label="E-poçt">
          <input name="email" type="email" defaultValue={s.email} className={input} />
        </Field>
        <Field label="WhatsApp nömrəsi" hint="Məs: +994 50 123 45 67. Boş qalsa, əsas telefon istifadə olunur. Düyməyə basanda WhatsApp tətbiqi açılır.">
          <input name="whatsapp" defaultValue={s.whatsapp} className={input} />
        </Field>
        <Field label="Ünvan">
          <input name="address" defaultValue={s.address} className={input} />
        </Field>
        <Field label="İş saatları">
          <input name="work_hours" defaultValue={s.work_hours} className={input} />
        </Field>
        <Field label="Instagram linki">
          <input name="instagram" defaultValue={s.instagram} placeholder="https://instagram.com/…" className={input} />
        </Field>
        <Field label="Facebook linki">
          <input name="facebook" defaultValue={s.facebook} placeholder="https://facebook.com/…" className={input} />
        </Field>
        <Field label="TikTok linki">
          <input name="tiktok" defaultValue={s.tiktok} placeholder="https://tiktok.com/@…" className={input} />
        </Field>
      </Card>

      <Card title="Footer">
        <div className="sm:col-span-2">
          <Field label="Qısa təsvir (loqonun altında)">
            <textarea name="footer_about" rows={2} defaultValue={s.footer_about} className={area} />
          </Field>
        </div>
      </Card>

      <div className="sticky bottom-3 flex items-center gap-3 rounded-lg border border-line bg-ink/95 p-3 backdrop-blur">
        <button disabled={pending} className="h-10 rounded-md bg-gold px-6 text-sm font-medium text-ink disabled:opacity-60">
          {pending ? "Yadda saxlanır…" : "Yadda saxla"}
        </button>
        {state.error && <span role="alert" className="text-sm text-red-400">{state.error}</span>}
        {state.ok && <span className="text-sm text-ok">Saxlandı ✓ — saytda bir dəqiqə ərzində görünür</span>}
        <span className="ml-auto hidden text-xs text-muted sm:block">Sahəni boş qoysanız, ilkin mətn qaytarılır.</span>
      </div>
    </form>
  );
}
