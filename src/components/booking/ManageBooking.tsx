"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { cancelBooking, lookupBooking, type BookingView } from "@/lib/booking/actions";
import { fmtDateTime, nowMs } from "@/lib/demo/useNow";
import { formatPrice } from "@/lib/pricing";

const field =
  "w-full rounded-lg border border-line bg-graphite px-4 py-3 text-fg placeholder:text-muted/70 focus:border-gold focus:outline-none";

const STATUS: Record<string, string> = {
  confirmed: "Təsdiqlənib",
  cancelled: "Ləğv edilib",
  completed: "Tamamlanıb",
  no_show: "Gəlmədi (no-show)",
};

export function ManageBooking() {
  const params = useSearchParams();
  const [reference, setReference] = useState(params.get("ref") ?? "");
  const [phone, setPhone] = useState("");
  const [booking, setBooking] = useState<BookingView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  async function find(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setError(null);
    const res = await lookupBooking(reference, phone);
    setBusy(false);
    if (!res.ok) {
      setBooking(null);
      return setError(res.error);
    }
    setBooking(res.booking);
    setConfirmCancel(false);
  }

  async function cancel() {
    setBusy(true);
    setError(null);
    const res = await cancelBooking(reference, phone);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    await find();
  }

  const canCancel = booking?.status === "confirmed" && booking.startsAt > nowMs();

  return (
    <div className="space-y-6">
      <form onSubmit={find} className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-charcoal p-6 sm:grid-cols-2">
        <div>
          <label htmlFor="m-ref" className="mb-1.5 block text-sm">Rezervasiya kodu</label>
          <input id="m-ref" className={field} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="GL-XXXXXXXX" required />
        </div>
        <div>
          <label htmlFor="m-phone" className="mb-1.5 block text-sm">Telefon (rezervasiyada yazdığınız)</label>
          <input id="m-phone" type="tel" className={field} value={phone} onChange={(e) => setPhone(e.target.value)} required />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={busy}>Rezervasiyanı tap</Button>
        </div>
      </form>

      {error && <p role="alert" className="text-sm text-bad">{error}</p>}

      {booking && (
        <section className="rounded-[var(--radius-card)] border border-line bg-charcoal p-6">
          <h2 className="font-display text-2xl">{booking.serviceName}</h2>
          <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <div className="flex justify-between"><dt className="text-muted">Kod</dt><dd>{booking.reference}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Status</dt><dd>{STATUS[booking.status] ?? booking.status}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Avtomobil</dt><dd>{booking.carLabel}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Başlanğıc</dt><dd>{fmtDateTime(booking.startsAt)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Məbləğ</dt><dd className="text-gold">{formatPrice(booking.price)}</dd></div>
          </dl>

          {booking.cancellation && (
            <p className="mt-4 rounded-lg border border-line bg-graphite p-4 text-sm">
              {booking.cancellation.noShow ? "No-show" : "Ləğv"}: tutulma {booking.cancellation.deductionPct}% ({formatPrice(booking.cancellation.deduction)}), geri qaytarılan məbləğ{" "}
              <span className="text-gold">{formatPrice(booking.cancellation.refund)}</span>. Demo rejim: real geri ödəniş aparılmır.
            </p>
          )}

          {canCancel && !confirmCancel && (
            <Button className="mt-5" variant="outline" onClick={() => setConfirmCancel(true)}>Rezervasiyanı ləğv et</Button>
          )}
          {canCancel && confirmCancel && (
            <div className="mt-5 rounded-lg border border-warn/50 bg-warn/10 p-4 text-sm">
              <p>
                İndi ləğv etsəniz tutulma {booking.deductionPct}% ({formatPrice(booking.deduction)}), geri qaytarılacaq məbləğ{" "}
                <span className="text-gold">{formatPrice(booking.refund)}</span>. Davam edək?
              </p>
              <div className="mt-3 flex gap-3">
                <Button size="sm" disabled={busy} onClick={() => void cancel()}>Bəli, ləğv et</Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirmCancel(false)}>Xeyr</Button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
