"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { otpSettings } from "@/config/business";
import { demo, useDemo } from "@/lib/demo/store";
import { issueOtp, normalizeAzPhone, otpErrorMessage, verifyOtp } from "@/lib/domain/otp";

const field =
  "w-full rounded-lg border border-line bg-graphite px-4 py-3 text-fg placeholder:text-muted/70 focus:border-gold focus:outline-none";

function randomCode(): string {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return String(a[0] % 10 ** otpSettings.codeLength).padStart(otpSettings.codeLength, "0");
}

/** Only same-site relative paths are allowed as redirect targets (prevents open redirects). */
function safeNext(raw: string | null): string {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/account";
}

export function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const s = useDemo();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const awaitingCode = Boolean(s.otp && s.otpPhone);

  const sendCode = (e?: FormEvent) => {
    e?.preventDefault();
    setError(null);
    const p = s.otpPhone && awaitingCode ? s.otpPhone : normalizeAzPhone(phone);
    if (!p) return setError("Telefon nömrəsi yanlışdır. Nümunə: 050 123 45 67");
    const res = issueOtp(s.otpPhone === p ? s.otp : null, randomCode(), Date.now(), otpSettings);
    if ("error" in res) {
      return setError(
        `${otpErrorMessage[res.error]}${res.retryAfterSec ? ` (${res.retryAfterSec} san.)` : ""}`,
      );
    }
    demo.update((st) => ({ ...st, otp: res.state, otpPhone: p }));
  };

  const verify = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = verifyOtp(s.otp, code.trim(), Date.now(), otpSettings);
    if (res.ok) {
      demo.update((st) => ({
        ...st,
        session: { phone: st.otpPhone!, name: st.session?.name ?? "" },
        otp: null,
        otpPhone: null,
      }));
      router.push(next);
      return;
    }
    demo.update((st) => ({ ...st, otp: res.state }));
    setError(otpErrorMessage[res.error]);
  };

  if (!s.loaded) return <div className="h-64 animate-pulse rounded-[var(--radius-card)] bg-charcoal" aria-busy />;

  if (s.session) {
    return (
      <div className="space-y-4">
        <p>Daxil olmusunuz: <strong>{s.session.phone}</strong></p>
        <Button onClick={() => router.push(next)}>Davam et</Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="rounded-lg border border-gold/40 bg-gold/10 p-4 text-sm text-gold">
        Demo rejim: SMS provayderi hələ seçilməyib, ona görə kod SMS ilə göndərilmir və aşağıda göstərilir. Real versiyada kod yalnız telefona gələcək.
      </p>
      {!awaitingCode ? (
        <form onSubmit={sendCode} className="space-y-4">
          <div>
            <label htmlFor="l-phone" className="mb-1.5 block text-sm">Telefon nömrəsi</label>
            <input id="l-phone" type="tel" autoComplete="tel" className={field} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="050 123 45 67" />
          </div>
          <Button type="submit" size="lg">Kod göndər</Button>
        </form>
      ) : (
        <form onSubmit={verify} className="space-y-4">
          <p className="text-sm text-muted">Kod göndərildi: {s.otpPhone}. Müddət: {otpSettings.ttlSec / 60} dəqiqə.</p>
          <p className="rounded-lg border border-line bg-graphite p-3 text-sm">
            <span className="text-muted">DEV kodu: </span>
            <span className="font-mono text-lg tracking-widest text-gold">{s.otp?.code}</span>
          </p>
          <div>
            <label htmlFor="l-code" className="mb-1.5 block text-sm">Təsdiq kodu</label>
            <input id="l-code" inputMode="numeric" autoComplete="one-time-code" maxLength={otpSettings.codeLength} className={field} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" size="lg">Daxil ol</Button>
            <Button type="button" variant="outline" size="lg" onClick={() => sendCode()}>Kodu yenidən göndər</Button>
            <Button type="button" variant="ghost" size="lg" onClick={() => demo.update((st) => ({ ...st, otp: null, otpPhone: null }))}>Nömrəni dəyiş</Button>
          </div>
        </form>
      )}
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}
    </div>
  );
}
