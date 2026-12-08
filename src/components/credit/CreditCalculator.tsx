"use client";

import { useState, type FormEvent } from "react";
import { Button, LinkButton } from "@/components/ui/Button";
import { DemoBadge } from "@/components/ui/badges";
import { creditSettings } from "@/config/business";
import { demo, uid, useDemo } from "@/lib/demo/store";
import { calculateInstallment, creditStatusLabel } from "@/lib/domain/credit";
import { normalizeAzPhone } from "@/lib/domain/otp";
import { formatPrice, getPricing } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";
import type { Service, VehicleCategory } from "@/types";

const field =
  "w-full rounded-lg border border-line bg-graphite px-4 py-3 text-fg placeholder:text-muted/70 focus:border-gold focus:outline-none";

export function CreditCalculator({ services }: { services: Service[] }) {
  const s = useDemo();
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [vehicle, setVehicle] = useState<VehicleCategory>("sedan");
  const [months, setMonths] = useState<number>(6);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneId, setDoneId] = useState<string | null>(null);

  const service = services.find((x) => x.id === serviceId);
  const pricing = service ? getPricing(service, vehicle) : null;
  const quote =
    pricing && pricing.price >= creditSettings.minAmount
      ? calculateInstallment(pricing.price, months, { annualRatePct: creditSettings.annualRatePct, feePct: creditSettings.feePct })
      : null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!service || !quote) return setError(`Minimum məbləğ ${formatPrice(creditSettings.minAmount)}-dir.`);
    if (!s.session) return setError("Müraciət üçün əvvəlcə daxil olun.");
    const p = normalizeAzPhone(phone || s.session.phone);
    if (!p) return setError("Telefon nömrəsi yanlışdır.");
    if (fullName.trim().length < 5) return setError("Ad və soyadı tam yazın.");
    if (!consent) return setError("Göstərici hesablama barədə məlumatı təsdiqləyin.");
    const id = uid("cr");
    demo.update((st) => ({
      ...st,
      credits: [...st.credits, {
        id, serviceId: service.id, serviceName: service.name, amount: quote.principal, months, monthly: quote.monthly,
        status: "submitted", fullName: fullName.trim(), phone: p, createdAt: Date.now(),
      }],
    }));
    setDoneId(id);
  };

  if (!s.loaded) return <div className="h-96 animate-pulse rounded-[var(--radius-card)] bg-charcoal" aria-busy />;

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="rounded-[var(--radius-card)] border border-line bg-charcoal p-6 sm:p-8">
        <h2 className="mb-5 font-display text-2xl">Kalkulyator</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="c-service" className="mb-1.5 block text-sm">Detailing xidməti</label>
            <select id="c-service" className={field} value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
              {services.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="c-veh" className="mb-1.5 block text-sm">{t.common.vehicle}</label>
            <select id="c-veh" className={field} value={vehicle} onChange={(e) => setVehicle(e.target.value as VehicleCategory)}>
              {(["sedan", "crossover", "suv"] as const).map((v) => <option key={v} value={v}>{t.vehicle[v]}</option>)}
            </select>
          </div>
          <fieldset>
            <legend className="mb-1.5 text-sm">Müddət</legend>
            <div className="flex gap-2">
              {creditSettings.months.map((m) => (
                <button key={m} type="button" aria-pressed={months === m} onClick={() => setMonths(m)}
                  className={cn("flex-1 rounded-lg border py-3 text-sm", months === m ? "border-gold bg-gold text-ink" : "border-line hover:border-gold/60")}>
                  {m} ay
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="mt-6 rounded-lg bg-graphite p-5">
          {quote ? (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Xidmətin qiyməti</dt><dd>{formatPrice(quote.principal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Komissiya</dt><dd>{formatPrice(quote.fee)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Faiz (illik)</dt><dd>{creditSettings.annualRatePct}%</dd></div>
              <div className="flex justify-between border-t border-line pt-2"><dt>Aylıq ödəniş</dt><dd className="font-display text-2xl text-gold">{formatPrice(quote.monthly)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Cəmi</dt><dd>{formatPrice(quote.totalPayable)}</dd></div>
            </dl>
          ) : (
            <p className="text-sm text-muted">Bu xidmət üçün hissə-hissə ödəniş mümkün deyil (minimum {formatPrice(creditSettings.minAmount)}).</p>
          )}
        </div>
        <p className="mt-4 rounded-lg border border-gold/40 bg-gold/10 p-3 text-xs text-gold">
          Hesablama göstəricidir. Bank tərəfdaşı hələ seçilməyib; faiz və komissiya yer tutucudur (0%). Son şərtlər bankın qiymətləndirməsi və təsdiqindən asılıdır. Kredit yalnız detailing xidmətləri üçündür.
        </p>
      </section>

      <section className="rounded-[var(--radius-card)] border border-line bg-charcoal p-6 sm:p-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-2xl">Müraciət</h2>
          <DemoBadge />
        </div>
        {!s.session ? (
          <div className="space-y-4">
            <p className="text-muted">Müraciət göndərmək üçün telefon nömrənizlə daxil olun.</p>
            <LinkButton href="/login?next=/credit">Daxil ol</LinkButton>
          </div>
        ) : doneId ? (
          <div role="status" className="space-y-3 rounded-lg border border-ok/50 bg-ok/10 p-5 text-sm">
            <p className="font-medium text-ok">Müraciət qeydə alındı (demo).</p>
            <p>Status: {creditStatusLabel[s.credits.find((c) => c.id === doneId)?.status ?? "submitted"]}. Real bank əlaqəsi qoşulmayıb, ona görə cavab gəlməyəcək.</p>
            <LinkButton href="/account/credit" variant="outline" size="sm">Müraciətlərimə bax</LinkButton>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="c-name" className="mb-1.5 block text-sm">Ad, soyad</label>
              <input id="c-name" className={field} value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={80} autoComplete="name" />
            </div>
            <div>
              <label htmlFor="c-phone" className="mb-1.5 block text-sm">Telefon</label>
              <input id="c-phone" type="tel" className={field} value={phone} placeholder={s.session.phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <p className="text-xs text-muted">Yalnız zəruri məlumat toplanır. Bank rekvizitləri və kart məlumatı soruşulmur.</p>
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-[#c8a951]" />
              <span>Hesablamanın göstərici olduğunu və son şərtlərin bankın qərarından asılı olduğunu başa düşürəm.</span>
            </label>
            {error && <p role="alert" className="text-sm text-bad">{error}</p>}
            <Button type="submit" size="lg">Müraciət göndər</Button>
          </form>
        )}
        <p className="mt-4 text-xs text-muted">Müraciətlər yalnız bu brauzerdə saxlanılır (demo).</p>
      </section>
    </div>
  );
}
