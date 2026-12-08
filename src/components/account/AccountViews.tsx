"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badges";
import { Button, LinkButton } from "@/components/ui/Button";
import { cancellationPolicy } from "@/config/business";
import { demo, uid, useDemo, type DemoBooking } from "@/lib/demo/store";
import { fmtDate, fmtDateTime, nowMs, useNow } from "@/lib/demo/useNow";
import { canCustomerCancel, quoteCancellation } from "@/lib/domain/cancellation";
import { buildSchedule, calculateInstallment, creditStatusLabel } from "@/lib/domain/credit";
import { formatPrice } from "@/lib/pricing";
import { t } from "@/lib/i18n";
import type { Branch, Service, VehicleCategory } from "@/types";

const field =
  "w-full rounded-lg border border-line bg-graphite px-4 py-3 text-fg placeholder:text-muted/70 focus:border-gold focus:outline-none";

const bookingStatus: Record<DemoBooking["status"], string> = {
  confirmed: "Təsdiqlənib",
  cancelled: "Ləğv edilib",
  completed: "Tamamlanıb",
  no_show: "Gəlmədi (no-show)",
};

const card = "rounded-[var(--radius-card)] border border-line bg-charcoal p-6";
const H1 = ({ children }: { children: React.ReactNode }) => <h1 className="mb-6 font-display text-3xl">{children}</h1>;
const Empty = ({ children }: { children: React.ReactNode }) => <p className="rounded-lg border border-dashed border-line p-6 text-sm text-muted">{children}</p>;
const bName = (branches: Branch[], id: string) => branches.find((b) => b.id === id)?.name ?? id;

function BookingRow({ b, branches }: { b: DemoBooking; branches: Branch[] }) {
  return (
    <Link href={`/account/reservations/${b.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-graphite p-4 hover:border-gold/60">
      <div>
        <p className="font-medium">{b.serviceName}</p>
        <p className="text-sm text-muted">{bName(branches, b.branchId)} · {fmtDateTime(b.start)}</p>
      </div>
      <div className="text-right">
        <p className="font-display text-lg text-gold">{formatPrice(b.price)}</p>
        <Badge>{bookingStatus[b.status]}</Badge>
      </div>
    </Link>
  );
}

export function OverviewView({ branches }: { branches: Branch[] }) {
  const s = useDemo();
  const now = useNow(30_000);
  const active = s.bookings.filter((b) => b.status === "confirmed" && (now === null || b.end > now)).sort((a, b) => a.start - b.start);
  const cancelled = s.bookings.filter((b) => b.status === "cancelled" || b.status === "no_show");
  return (
    <div className="space-y-8">
      <H1>Ümumi baxış</H1>
      <section className={card}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl">Aktiv rezervasiyalar</h2>
          <LinkButton href="/booking" size="sm">Yeni rezervasiya</LinkButton>
        </div>
        {active.length === 0 ? <Empty>Aktiv rezervasiya yoxdur.</Empty> : <div className="space-y-3">{active.map((b) => <BookingRow key={b.id} b={b} branches={branches} />)}</div>}
      </section>
      <section className={card}>
        <h2 className="mb-4 font-display text-xl">Ləğv tarixçəsi</h2>
        {cancelled.length === 0 ? <Empty>Ləğv edilmiş rezervasiya yoxdur.</Empty> : (
          <ul className="space-y-3 text-sm">
            {cancelled.map((b) => (
              <li key={b.id} className="rounded-lg bg-graphite p-4">
                <p className="font-medium">{b.serviceName} · {fmtDateTime(b.start)}</p>
                {b.cancellation && (
                  <p className="text-muted">Səbəb: {b.cancellation.reason} · Tutulma: {b.cancellation.deductionPct}% ({formatPrice(b.cancellation.deduction)}) · Geri qaytarılan: {formatPrice(b.cancellation.refund)}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export function OrdersView({ branches }: { branches: Branch[] }) {
  const s = useDemo();
  const wash = s.entries.filter((e) => e.phone && e.phone === s.session?.phone);
  return (
    <div className="space-y-8">
      <H1>Sifarişlər</H1>
      <section className={card}>
        <h2 className="mb-4 font-display text-xl">Detailing</h2>
        {s.bookings.length === 0 ? <Empty>Hələ sifariş yoxdur.</Empty> : <div className="space-y-3">{[...s.bookings].sort((a, b) => b.createdAt - a.createdAt).map((b) => <BookingRow key={b.id} b={b} branches={branches} />)}</div>}
      </section>
      <section className={card}>
        <h2 className="mb-4 font-display text-xl">Avtomobil yuma (növbə)</h2>
        {wash.length === 0 ? <Empty>Bu nömrə ilə növbə qeydi yoxdur.</Empty> : (
          <ul className="space-y-3 text-sm">
            {wash.map((e) => (
              <li key={e.id} className="flex justify-between rounded-lg bg-graphite p-4">
                <span>{e.serviceName} · {e.vehicleLabel} · {bName(branches, e.branchId)}</span>
                <Badge>{{ waiting: "Növbədə", in_service: "Xidmətdə", completed: "Tamamlanıb", cancelled: "Ləğv" }[e.status]}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export function PaymentsView() {
  const s = useDemo();
  const refundStatus = { pending: "Gözlənilir", completed: "Tamamlanıb" } as const;
  return (
    <div className="space-y-8">
      <H1>Ödənişlər və geri qaytarmalar</H1>
      <section className={card}>
        <h2 className="mb-4 font-display text-xl">Ödəniş tarixçəsi</h2>
        {s.payments.length === 0 ? <Empty>Ödəniş yoxdur.</Empty> : (
          <ul className="space-y-3 text-sm">
            {s.payments.map((p) => (
              <li key={p.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-graphite p-4">
                <span>{fmtDateTime(p.createdAt)} · {p.id}</span>
                <span><span className="mr-3 font-display text-gold">{formatPrice(p.amount)}</span><Badge>{{ succeeded: "Uğurlu", refunded: "Geri qaytarılıb", partially_refunded: "Qismən geri qaytarılıb" }[p.status]}</Badge></span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-muted">Demo ödənişlərdir, real pul hərəkəti olmayıb.</p>
      </section>
      <section className={card}>
        <h2 className="mb-4 font-display text-xl">Geri qaytarmalar</h2>
        {s.refunds.length === 0 ? <Empty>Geri qaytarma yoxdur.</Empty> : (
          <ul className="space-y-3 text-sm">
            {s.refunds.map((r) => (
              <li key={r.id} className="flex justify-between rounded-lg bg-graphite p-4">
                <span>{fmtDateTime(r.createdAt)}</span>
                <span><span className="mr-3 font-display text-gold">{formatPrice(r.amount)}</span><Badge>{refundStatus[r.status]}</Badge></span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export function CreditView() {
  const s = useDemo();
  return (
    <div className="space-y-8">
      <H1>Kredit müraciətləri</H1>
      <section className={card}>
        {s.credits.length === 0 ? (
          <div className="space-y-4"><Empty>Müraciət yoxdur.</Empty><LinkButton href="/credit" size="sm">Kalkulyatora keç</LinkButton></div>
        ) : (
          <ul className="space-y-4">
            {s.credits.map((c) => {
              const quote = calculateInstallment(c.amount, c.months, { annualRatePct: 0, feePct: 0 });
              return (
                <li key={c.id} className="rounded-lg bg-graphite p-4 text-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="font-medium">{c.serviceName} · {c.months} ay · {formatPrice(c.monthly)}/ay</span>
                    <Badge>{creditStatusLabel[c.status]}</Badge>
                  </div>
                  {c.status === "approved" ? (
                    <ul className="mt-3 grid gap-1 text-muted sm:grid-cols-2">
                      {buildSchedule(quote, c.createdAt).map((r) => <li key={r.n}>{r.n}. {fmtDate(r.due)} — {formatPrice(r.amount)}</li>)}
                    </ul>
                  ) : (
                    <p className="mt-2 text-muted">Ödəniş cədvəli bank şərtləri təsdiqləndikdən sonra göstəriləcək.</p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

export function CarsView() {
  const s = useDemo();
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [plate, setPlate] = useState("");
  const [category, setCategory] = useState<VehicleCategory>("sedan");
  const [error, setError] = useState<string | null>(null);

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (brand.trim().length < 2 || model.trim().length < 1) return setError("Marka və modeli yazın.");
    if (!/^(19|20)\d{2}$/.test(year)) return setError("İl düzgün deyil (məs. 2021).");
    demo.update((st) => ({ ...st, cars: [...st.cars, { id: uid("car"), brand: brand.trim(), model: model.trim(), year, plate: plate.trim().toUpperCase(), category }] }));
    setBrand(""); setModel(""); setYear(""); setPlate(""); setError(null);
  };

  return (
    <div className="space-y-8">
      <H1>Avtomobillərim</H1>
      <section className={card}>
        {s.cars.length === 0 ? <Empty>Saxlanmış avtomobil yoxdur.</Empty> : (
          <ul className="space-y-3">
            {s.cars.map((c) => (
              <li key={c.id} className="flex items-center justify-between rounded-lg bg-graphite p-4 text-sm">
                <span><strong>{c.brand} {c.model}</strong> · {c.year} · {t.vehicle[c.category]}{c.plate && ` · ${c.plate}`}</span>
                <Button variant="ghost" size="sm" onClick={() => { if (confirm("Avtomobil silinsin?")) demo.update((st) => ({ ...st, cars: st.cars.filter((x) => x.id !== c.id) })); }}>Sil</Button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className={card}>
        <h2 className="mb-4 font-display text-xl">Avtomobil əlavə et</h2>
        <form onSubmit={add} className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="car-b" className="mb-1.5 block text-sm">Marka</label><input id="car-b" className={field} value={brand} onChange={(e) => setBrand(e.target.value)} maxLength={30} /></div>
          <div><label htmlFor="car-m" className="mb-1.5 block text-sm">Model</label><input id="car-m" className={field} value={model} onChange={(e) => setModel(e.target.value)} maxLength={30} /></div>
          <div><label htmlFor="car-y" className="mb-1.5 block text-sm">İl</label><input id="car-y" inputMode="numeric" className={field} value={year} onChange={(e) => setYear(e.target.value)} maxLength={4} /></div>
          <div><label htmlFor="car-p" className="mb-1.5 block text-sm">Dövlət nömrəsi (ixtiyari)</label><input id="car-p" className={field} value={plate} onChange={(e) => setPlate(e.target.value)} maxLength={12} /></div>
          <div className="sm:col-span-2">
            <label htmlFor="car-c" className="mb-1.5 block text-sm">{t.common.vehicle}</label>
            <select id="car-c" className={field} value={category} onChange={(e) => setCategory(e.target.value as VehicleCategory)}>
              {(["sedan", "crossover", "suv"] as const).map((v) => <option key={v} value={v}>{t.vehicle[v]}</option>)}
            </select>
          </div>
          {error && <p role="alert" className="text-sm text-bad sm:col-span-2">{error}</p>}
          <div className="sm:col-span-2"><Button type="submit">Əlavə et</Button></div>
        </form>
      </section>
    </div>
  );
}

export function FavoritesView({ services }: { services: Service[] }) {
  const s = useDemo();
  const toggle = (id: string) =>
    demo.update((st) => ({ ...st, favorites: st.favorites.includes(id) ? st.favorites.filter((x) => x !== id) : [...st.favorites, id] }));
  return (
    <div className="space-y-8">
      <H1>Sevimli xidmətlər</H1>
      <section className={card}>
        <ul className="divide-y divide-line">
          {services.map((x) => {
            const fav = s.favorites.includes(x.id);
            return (
              <li key={x.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <Link href={`/services/${x.slug}`} className="hover:text-gold">{x.name}</Link>
                <Button variant={fav ? "primary" : "outline"} size="sm" aria-pressed={fav} onClick={() => toggle(x.id)}>{fav ? "Sevimlidir" : "Sevimliyə əlavə et"}</Button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export function ProfileView() {
  const s = useDemo();
  const [name, setName] = useState(s.session?.name ?? "");
  const [saved, setSaved] = useState(false);
  const save = (e: FormEvent) => {
    e.preventDefault();
    demo.update((st) => (st.session ? { ...st, session: { ...st.session, name: name.trim().slice(0, 80) } } : st));
    setSaved(true);
  };
  return (
    <div className="space-y-8">
      <H1>Profil</H1>
      <section className={card}>
        <form onSubmit={save} className="max-w-md space-y-4">
          <div><label htmlFor="p-name" className="mb-1.5 block text-sm">Ad, soyad</label><input id="p-name" className={field} value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} maxLength={80} /></div>
          <div><label htmlFor="p-phone" className="mb-1.5 block text-sm">Telefon (dəyişmək üçün yenidən təsdiq lazımdır)</label><input id="p-phone" className={field} value={s.session?.phone ?? ""} readOnly /></div>
          <Button type="submit">Yadda saxla</Button>
          {saved && <p role="status" className="text-sm text-ok">Saxlanıldı.</p>}
        </form>
      </section>
      <section className={card}>
        <h2 className="mb-2 font-display text-xl">Demo məlumatları</h2>
        <p className="mb-4 text-sm text-muted">Bütün demo məlumatlar yalnız bu brauzerdə saxlanılır.</p>
        <Button variant="outline" size="sm" onClick={() => { if (confirm("Bütün demo məlumatlar silinsin?")) demo.reset(); }}>Demo məlumatlarını sıfırla</Button>
      </section>
    </div>
  );
}

export function ReservationView({ id, branches }: { id: string; branches: Branch[] }) {
  const s = useDemo();
  const now = useNow(30_000);
  const [reason, setReason] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const b = s.bookings.find((x) => x.id === id);

  if (!b) return <Empty>Rezervasiya tapılmadı. <Link href="/account" className="text-gold">Geri</Link></Empty>;
  const payment = s.payments.find((p) => p.id === b.paymentId);
  const refund = s.refunds.find((r) => r.bookingId === b.id);
  const cancellable = now !== null && canCustomerCancel(b.start, now, b.status);
  const quote = now !== null ? quoteCancellation({ paidAmount: b.price, appointmentStart: b.start, now, policy: cancellationPolicy }) : null;

  const cancel = () => {
    if (reason.trim().length < 3) return setError("Ləğv səbəbini yazın.");
    const nowTs = nowMs();
    if (!canCustomerCancel(b.start, nowTs, b.status)) return setError("Bu rezervasiyanı artıq ləğv etmək mümkün deyil.");
    const q = quoteCancellation({ paidAmount: b.price, appointmentStart: b.start, now: nowTs, policy: cancellationPolicy });
    demo.update((st) => ({
      ...st,
      bookings: st.bookings.map((x) => x.id === b.id ? { ...x, status: "cancelled", cancellation: { at: nowTs, reason: reason.trim(), deductionPct: q.deductionPct, deduction: q.deduction, refund: q.refund } } : x),
      payments: st.payments.map((p) => p.id === b.paymentId ? { ...p, status: q.deduction > 0 ? "partially_refunded" : "refunded" } : p),
      refunds: [...st.refunds, { id: uid("rf"), paymentId: b.paymentId, bookingId: b.id, amount: q.refund, status: "pending", createdAt: nowTs }],
    }));
    setConfirming(false);
  };

  return (
    <div className="space-y-6">
      <H1>Rezervasiya</H1>
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl">{b.serviceName}</h2>
          <Badge>{bookingStatus[b.status]}</Badge>
        </div>
        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          <div className="flex justify-between"><dt className="text-muted">Filial</dt><dd>{bName(branches, b.branchId)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Tarix/vaxt</dt><dd>{fmtDateTime(b.start)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Avtomobil</dt><dd>{b.carLabel === t.vehicle[b.vehicle] ? b.carLabel : `${b.carLabel} (${t.vehicle[b.vehicle]})`}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Ödənilən məbləğ</dt><dd className="text-gold">{formatPrice(b.price)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Ödəniş</dt><dd>{payment ? `${payment.id} (demo)` : "—"}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Şərtlər qəbul edilib</dt><dd>{fmtDateTime(b.policyAcceptedAt)}</dd></div>
        </dl>
      </section>

      {b.cancellation && (
        <section className={card}>
          <h2 className="mb-3 font-display text-xl">Ləğv məlumatı</h2>
          <p className="text-sm text-muted">Səbəb: {b.cancellation.reason}</p>
          <p className="mt-1 text-sm">Tutulma: {b.cancellation.deductionPct}% ({formatPrice(b.cancellation.deduction)}) · Geri qaytarılan: <span className="text-gold">{formatPrice(b.cancellation.refund)}</span></p>
          {refund && <p className="mt-1 text-sm text-muted">Geri qaytarma statusu: {refund.status === "pending" ? "Gözlənilir (demo)" : "Tamamlanıb"}</p>}
        </section>
      )}

      {cancellable && quote && (
        <section className={card}>
          <h2 className="mb-3 font-display text-xl">Rezervasiyanı ləğv et</h2>
          <p className="text-sm text-muted">İndi ləğv etsəniz: tutulma <strong className="text-fg">{quote.deductionPct}%</strong> ({formatPrice(quote.deduction)}), geri qaytarılacaq məbləğ <strong className="text-gold">{formatPrice(quote.refund)}</strong>.</p>
          {!confirming ? (
            <Button variant="outline" className="mt-4" onClick={() => setConfirming(true)}>Ləğv etmək istəyirəm</Button>
          ) : (
            <div className="mt-4 space-y-3">
              <label htmlFor="cx-reason" className="block text-sm">Ləğv səbəbi</label>
              <textarea id="cx-reason" className={field} rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
              {error && <p role="alert" className="text-sm text-bad">{error}</p>}
              <div className="flex gap-3">
                <Button onClick={cancel}>Ləğvi təsdiqlə</Button>
                <Button variant="ghost" onClick={() => setConfirming(false)}>Vazkeç</Button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

