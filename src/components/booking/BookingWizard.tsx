"use client";

import { CheckCircle2, Timer } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Button, LinkButton } from "@/components/ui/Button";
import { DemoBadge } from "@/components/ui/badges";
import { bookingSettings, cancellationPolicy } from "@/config/business";
import { createBooking, getBusy, placeHold, releaseHold } from "@/lib/booking/actions";
import { fmtDate, fmtDateTime, fmtTime, useNow } from "@/lib/demo/useNow";
import { buildSlots, firstAvailable, startOfDay, type Interval } from "@/lib/domain/booking";
import { formatDuration, formatPrice, getPricing } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";
import type { Branch, Service, VehicleCategory } from "@/types";

const MIN = 60_000;
const DAY = 86_400_000;
const field =
  "w-full rounded-lg border border-line bg-graphite px-4 py-3 text-fg placeholder:text-muted/70 focus:border-gold focus:outline-none";

function Step({ n, title, done, children }: { n: number; title: string; done?: boolean; children: React.ReactNode }) {
  return (
    <section className="rounded-[var(--radius-card)] border border-line bg-charcoal p-6">
      <h2 className="mb-5 flex items-center gap-3 font-display text-2xl">
        <span className={cn("flex h-8 w-8 items-center justify-center rounded-full border text-sm", done ? "border-gold bg-gold text-ink" : "border-line text-muted")}>{done ? "✓" : n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

interface Hold {
  id: string;
  expiresAt: number;
  price: number;
  durationMin: number;
}

export function BookingWizard({ services, branches, initialServiceId }: { services: Service[]; branches: Branch[]; initialServiceId?: string }) {
  const now = useNow(1000);
  const [holder] = useState(() => crypto.randomUUID().replaceAll("-", "") + "ab");
  const [serviceId, setServiceId] = useState(initialServiceId ?? "");
  const [vehicle, setVehicle] = useState<VehicleCategory>("sedan");
  const [carLabel, setCarLabel] = useState("");
  const [branchId, setBranchId] = useState(branches[0].id);
  const [dayOffset, setDayOffset] = useState(1);
  const [slotStart, setSlotStart] = useState<number | null>(null);
  const [hold, setHold] = useState<Hold | null>(null);
  const [busy, setBusy] = useState<Record<string, Interval[]>>({});
  const [refresh, setRefresh] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [paying, setPaying] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneRef, setDoneRef] = useState<string | null>(null);

  const service = services.find((x) => x.id === serviceId) ?? null;
  const pricing = service ? getPricing(service, vehicle) : null;
  const branch = branches.find((b) => b.id === branchId)!;

  const holdLeftSec = hold && now ? Math.max(0, Math.floor((hold.expiresAt - now) / 1000)) : null;
  const holdExpired = hold !== null && holdLeftSec === 0;
  const activeSlot = holdExpired ? null : slotStart;
  const dayStart = now ? startOfDay(now) + dayOffset * DAY : null;
  const branchKey = branches.map((b) => b.id).join(",");

  // Busy intervals come from the database (confirmed bookings + other people's active holds).
  useEffect(() => {
    if (dayStart === null) return;
    let alive = true;
    const load = () => getBusy(branchKey.split(","), dayStart).then((d) => alive && setBusy(d));
    load();
    const timer = setInterval(load, 20_000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [dayStart, branchKey, refresh]);

  const slotsFor = (bId: string) =>
    now && dayStart !== null && pricing
      ? buildSlots({
          dayStart,
          durationMin: pricing.durationMin,
          bufferMin: bookingSettings.bufferMin,
          stepMin: bookingSettings.slotStepMin,
          occupied: busy[bId] ?? [],
          now,
          minLeadMin: bookingSettings.minLeadMinutes,
        })
      : [];

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const slots = useMemo(() => slotsFor(branchId), [branchId, dayStart, pricing, busy, now && Math.floor(now / 60000)]);
  const availableCount = slots.filter((x) => x.available).length;
  const alternatives = useMemo(
    () =>
      branches
        .filter((b) => b.id !== branchId)
        .map((b) => ({ branch: b, slots: firstAvailable(slotsFor(b.id), 3) }))
        .filter((a) => a.slots.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [branchId, dayStart, pricing, busy, now && Math.floor(now / 60000)],
  );

  if (now === null) return <div className="h-96 animate-pulse rounded-[var(--radius-card)] bg-charcoal" aria-busy />;

  const dropHold = () => {
    if (hold) void releaseHold(holder);
    setHold(null);
    setSlotStart(null);
    setPaying(false);
  };

  if (doneRef) {
    return (
      <div className="rounded-[var(--radius-card)] border border-ok/50 bg-ok/10 p-8">
        <CheckCircle2 className="text-ok" size={36} aria-hidden />
        <h2 className="mt-4 font-display text-3xl">Rezervasiya təsdiqləndi</h2>
        <p className="mt-3 text-fg/90">
          Rezervasiya kodu: <span className="font-display text-2xl text-gold">{doneRef}</span>
        </p>
        <p className="mt-2 text-sm text-muted">Bu kodu və telefon nömrənizi saxlayın: rezervasiyaya baxmaq və ləğv etmək üçün lazımdır. Demo rejim: real ödəniş aparılmadı, bildiriş göndərilmədi.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <LinkButton href={`/booking/manage?ref=${doneRef}`}>Rezervasiyaya bax</LinkButton>
          <LinkButton href="/" variant="outline">Ana səhifə</LinkButton>
        </div>
      </div>
    );
  }

  const days = Array.from({ length: bookingSettings.horizonDays }, (_, i) => startOfDay(now) + i * DAY);

  const pickSlot = async (start: number) => {
    if (!service) return;
    setError(null);
    setAccepted(false);
    setPaying(false);
    setWorking(true);
    const res = await placeHold({ branchId, serviceId: service.id, vehicle, startMs: start, holder });
    setWorking(false);
    if (!res.ok) {
      setHold(null);
      setSlotStart(null);
      setRefresh((n) => n + 1);
      return setError(res.error);
    }
    setHold({ id: res.holdId, expiresAt: res.expiresAt, price: res.price, durationMin: res.durationMin });
    setSlotStart(start);
  };

  const confirm = async () => {
    if (!hold || activeSlot === null) return;
    setError(null);
    setWorking(true);
    const res = await createBooking({ holdId: hold.id, holder, name, phone, car: carLabel.trim() || t.vehicle[vehicle], accepted });
    setWorking(false);
    if (!res.ok) {
      setError(res.error);
      if (res.error.includes("vaxt")) {
        setHold(null);
        setSlotStart(null);
        setPaying(false);
        setRefresh((n) => n + 1);
      }
      return;
    }
    setDoneRef(res.reference);
  };

  const contactOk = name.trim().length >= 2 && phone.replace(/[^0-9]/g, "").length >= 9;

  return (
    <div className="space-y-6">
      <p className="rounded-lg border border-gold/40 bg-gold/10 p-4 text-sm text-gold">
        Demo rejim: ödəniş provayderi seçilməyib, ona görə real ödəniş və bildiriş yoxdur. Rezervasiya bazada saxlanılır, qiymət və vaxt serverdə yoxlanılır.
      </p>

      <Step n={1} title="Xidmət və avtomobil" done={Boolean(service && pricing)}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="b-service" className="mb-1.5 block text-sm">Detailing xidməti</label>
            <select id="b-service" className={field} value={serviceId} onChange={(e) => { setServiceId(e.target.value); dropHold(); }}>
              <option value="">Seçin…</option>
              {services.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="b-veh" className="mb-1.5 block text-sm">{t.common.vehicle}</label>
            <select id="b-veh" className={field} value={vehicle} onChange={(e) => { setVehicle(e.target.value as VehicleCategory); dropHold(); }}>
              {(["sedan", "crossover", "suv"] as const).map((v) => <option key={v} value={v} disabled={service ? !service.vehicleCategories.includes(v) : false}>{t.vehicle[v]}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="b-car" className="mb-1.5 block text-sm">Avtomobil (marka/model)</label>
            <input id="b-car" className={field} value={carLabel} onChange={(e) => setCarLabel(e.target.value)} maxLength={50} placeholder="BMW 520" />
          </div>
        </div>
        {service && pricing && (
          <p className="mt-4 text-sm text-muted">
            Qiymət: <span className="text-gold">{formatPrice(pricing.price)}</span> · Müddət: <span className="text-fg">{formatDuration(pricing.durationMin)}</span> (detailing postu bu müddət boyu ayrılır) <DemoBadge className="ml-2" />
          </p>
        )}
      </Step>

      {service && pricing && (
        <Step n={2} title="Filial, tarix və vaxt" done={activeSlot !== null}>
          <div role="tablist" aria-label="Filial" className="mb-5 flex flex-wrap gap-2">
            {branches.map((b) => (
              <button key={b.id} role="tab" aria-selected={branchId === b.id} onClick={() => { setBranchId(b.id); dropHold(); }}
                className={cn("rounded-full border px-4 py-2 text-sm", branchId === b.id ? "border-gold bg-gold text-ink" : "border-line hover:border-gold/60")}>
                {b.name.replace("Glossify ", "")}
              </button>
            ))}
          </div>
          <div className="mb-5 flex gap-2 overflow-x-auto pb-2" role="listbox" aria-label="Tarix">
            {days.map((d, i) => (
              <button key={d} role="option" aria-selected={dayOffset === i} onClick={() => { setDayOffset(i); dropHold(); }}
                className={cn("min-w-24 shrink-0 rounded-lg border px-3 py-2 text-center text-sm", dayOffset === i ? "border-gold bg-gold/10 text-gold" : "border-line hover:border-gold/60")}>
                {fmtDate(d)}
              </button>
            ))}
          </div>
          {availableCount === 0 ? (
            <p className="rounded-lg border border-warn/50 bg-warn/10 p-4 text-sm">Bu filialda seçilmiş gün üçün boş vaxt yoxdur (xidmət {formatDuration(pricing.durationMin)} çəkir).</p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
              {slots.filter((x) => x.available).map((x) => (
                <button key={x.start} disabled={working} onClick={() => void pickSlot(x.start)} aria-pressed={activeSlot === x.start}
                  className={cn("rounded-lg border px-2 py-2 text-sm disabled:opacity-60", activeSlot === x.start ? "border-gold bg-gold text-ink" : "border-line hover:border-gold/60")}>
                  {fmtTime(x.start)}
                </button>
              ))}
            </div>
          )}
          {alternatives.length > 0 && availableCount < 6 && (
            <div className="mt-5 text-sm">
              <p className="text-muted">Alternativ filiallar (eyni gün):</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {alternatives.map((a) => (
                  <li key={a.branch.id}>
                    <button className="rounded-full border border-gold/60 px-3 py-1 text-gold hover:bg-gold/10" onClick={() => { setBranchId(a.branch.id); dropHold(); }}>
                      {a.branch.name.replace("Glossify ", "")}: {a.slots.map((x) => fmtTime(x.start)).join(", ")}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {holdExpired && <p role="alert" className="mt-4 text-sm text-warn">Seçilmiş vaxtın saxlanma müddəti bitdi və yer sərbəst buraxıldı. Zəhmət olmasa yenidən seçin.</p>}
        </Step>
      )}

      {service && pricing && activeSlot !== null && hold && (
        <Step n={3} title="Yoxlama və ödəniş">
          <p className="mb-4 flex items-center gap-2 text-sm text-warn">
            <Timer size={16} aria-hidden /> Vaxt sizin üçün saxlanılır: {Math.floor((holdLeftSec ?? 0) / 60)}:{String((holdLeftSec ?? 0) % 60).padStart(2, "0")}
          </p>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div className="flex justify-between"><dt className="text-muted">Xidmət</dt><dd>{service.name}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Avtomobil</dt><dd>{carLabel || t.vehicle[vehicle]} ({t.vehicle[vehicle]})</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Filial</dt><dd>{branch.name}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Tarix/vaxt</dt><dd>{fmtDateTime(activeSlot)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Müddət</dt><dd>{formatDuration(hold.durationMin)} (→ {fmtTime(activeSlot + hold.durationMin * MIN)})</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Ümumi məbləğ</dt><dd className="font-display text-xl text-gold">{formatPrice(hold.price)}</dd></div>
          </dl>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="b-name" className="mb-1.5 block text-sm">Ad və soyad</label>
              <input id="b-name" className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" />
            </div>
            <div>
              <label htmlFor="b-phone" className="mb-1.5 block text-sm">Telefon</label>
              <input id="b-phone" type="tel" className={field} value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} autoComplete="tel" placeholder="+994 50 000 00 00" />
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-line bg-graphite p-4 text-sm">
            <h3 className="font-medium">Ləğv və geri qaytarma şərtləri</h3>
            <ul className="mt-2 space-y-1 text-muted">
              <li>24 saatdan çox qalmış: tutulma yoxdur (0%)</li>
              <li>12–24 saat: {cancellationPolicy.tiers[1].deductionPct}%</li>
              <li>2–12 saat: {cancellationPolicy.tiers[2].deductionPct}%</li>
              <li>2 saatdan az: {cancellationPolicy.tiers[3].deductionPct}%</li>
              <li>Gəlmədikdə (no-show): {cancellationPolicy.noShowDeductionPct}%</li>
            </ul>
            <p className="mt-2 text-xs text-muted">Faiz xidmətin tam qiymətindən hesablanır. Şərtlər demo dəyərlərdir və buraxılışdan əvvəl hüquqi baxışdan keçəcək.</p>
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-1 h-4 w-4 accent-[#c8a951]" />
            <span>Ləğv və geri qaytarma şərtləri ilə tanış oldum və qəbul edirəm.</span>
          </label>

          {!paying ? (
            <Button className="mt-5" size="lg" disabled={!accepted || !contactOk} onClick={() => setPaying(true)}>Ödənişə keç</Button>
          ) : (
            <div className="mt-5 rounded-lg border border-gold/40 bg-gold/10 p-5">
              <h3 className="font-medium text-gold">Demo ödəniş</h3>
              <p className="mt-2 text-sm text-fg/90">
                Real versiyada siz provayderin təhlükəsiz səhifəsinə yönləndiriləcəksiniz (3D Secure/OTP bank tərəfindən aparılır). Glossify kart məlumatını, CVV və ya OTP kodunu heç vaxt görmür və saxlamır. Ödəniş yalnız provayderin server təsdiqi (webhook) ilə uğurlu sayılacaq.
              </p>
              <Button className="mt-4" size="lg" disabled={working} onClick={() => void confirm()}>Demo ödənişi təsdiqlə ({formatPrice(hold.price)})</Button>
            </div>
          )}
          {error && <p role="alert" className="mt-4 text-sm text-bad">{error}</p>}
        </Step>
      )}
      {error && activeSlot === null && <p role="alert" className="text-sm text-bad">{error}</p>}
      <p className="text-center text-sm text-muted">
        Rezervasiyanız var? <Link href="/booking/manage" className="text-gold hover:underline">Baxın və ya ləğv edin</Link> · Hissə-hissə ödəniş lazımdır? <Link href="/credit" className="text-gold hover:underline">Kredit kalkulyatoru</Link>
      </p>
    </div>
  );
}
