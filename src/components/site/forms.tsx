"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { sendContact, sendReview } from "@/lib/contact/actions";

const field =
  "w-full rounded-lg border border-line bg-graphite px-4 py-3 text-fg placeholder:text-muted/70 focus:border-gold focus:outline-none";

/** Hidden honeypot: real visitors never see or fill it; simple bots do. */
function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Veb sayt
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

type Status = { type: "idle" } | { type: "ok"; text: string } | { type: "error"; text: string };

function Notice({ status }: { status: Status }) {
  if (status.type === "idle") return null;
  return (
    <p role={status.type === "error" ? "alert" : "status"} className={status.type === "error" ? "text-sm text-bad" : "rounded-lg border border-ok/50 bg-ok/10 p-4 text-sm text-ok"}>
      {status.text}
    </p>
  );
}

export function ContactForm() {
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setBusy(true);
    const res = await sendContact({
      name: String(fd.get("name") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      message: String(fd.get("message") ?? ""),
      website: String(fd.get("website") ?? ""),
    });
    setBusy(false);
    if (!res.ok) return setStatus({ type: "error", text: res.error });
    form.reset();
    setStatus({ type: "ok", text: "Mesajınız göndərildi. Tezliklə sizinlə əlaqə saxlanılacaq." });
  };
  return (
    <form onSubmit={submit} className="relative space-y-4">
      <div>
        <label htmlFor="c-name" className="mb-1.5 block text-sm">Ad</label>
        <input id="c-name" name="name" required minLength={2} maxLength={80} autoComplete="name" className={field} />
      </div>
      <div>
        <label htmlFor="c-phone" className="mb-1.5 block text-sm">Telefon</label>
        <input id="c-phone" name="phone" type="tel" required pattern="[+0-9 ()\-]{9,20}" autoComplete="tel" placeholder="+994 XX XXX XX XX" className={field} />
      </div>
      <div>
        <label htmlFor="c-msg" className="mb-1.5 block text-sm">Mesaj</label>
        <textarea id="c-msg" name="message" required minLength={10} maxLength={1000} rows={5} className={field} />
      </div>
      <Honeypot />
      <Button type="submit" size="lg" disabled={busy}>Göndər</Button>
      <Notice status={status} />
    </form>
  );
}

export function ReviewForm() {
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(5);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setBusy(true);
    const res = await sendReview({
      name: String(fd.get("name") ?? ""),
      rating,
      text: String(fd.get("text") ?? ""),
      website: String(fd.get("website") ?? ""),
    });
    setBusy(false);
    if (!res.ok) return setStatus({ type: "error", text: res.error });
    form.reset();
    setStatus({ type: "ok", text: "Təşəkkür edirik! Rəyiniz moderasiyadan sonra dərc olunacaq." });
  };
  return (
    <form onSubmit={submit} className="relative space-y-4">
      <div>
        <label htmlFor="r-name" className="mb-1.5 block text-sm">Ad</label>
        <input id="r-name" name="name" required minLength={2} maxLength={80} className={field} />
      </div>
      <div>
        <label htmlFor="r-rating" className="mb-1.5 block text-sm">Qiymət (1–5)</label>
        <select id="r-rating" value={rating} onChange={(e) => setRating(Number(e.target.value))} className={field}>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="r-text" className="mb-1.5 block text-sm">Rəyiniz</label>
        <textarea id="r-text" name="text" required minLength={10} maxLength={800} rows={4} className={field} />
      </div>
      <Honeypot />
      <Button type="submit" disabled={busy}>Rəy göndər</Button>
      <p className="text-xs text-muted">Rəylər dərc olunmazdan əvvəl moderasiyadan keçəcək.</p>
      <Notice status={status} />
    </form>
  );
}
