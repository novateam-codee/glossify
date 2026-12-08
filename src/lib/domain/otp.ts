/**
 * Phone OTP rules (pure logic). The real flow runs on the server: the code is hashed at rest,
 * delivered through an SMS adapter, and rate-limited per phone and per IP. This module encodes the
 * rules so they can be unit-tested; the demo UI uses it with an on-screen "dev" code.
 */
export interface OtpConfig {
  ttlSec: number;
  maxAttempts: number;
  maxResends: number;
  resendCooldownSec: number;
  lockSec: number;
}

export interface OtpState {
  code: string;
  issuedAt: number;
  expiresAt: number;
  attempts: number;
  sends: number;
  lockedUntil: number | null;
}

export type OtpError = "cooldown" | "too_many_sends" | "locked" | "expired" | "wrong_code" | "no_code";

/** Normalises Azerbaijani mobile numbers to +994XXXXXXXXX or returns null when invalid. */
export function normalizeAzPhone(input: string): string | null {
  const digits = input.replace(/[^\d+]/g, "");
  let d = digits.startsWith("+") ? digits.slice(1) : digits;
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("994")) d = d.slice(3);
  else if (d.startsWith("0")) d = d.slice(1);
  // 9 national digits; operator prefixes 10, 50, 51, 55, 60, 70, 77, 99
  if (!/^(10|50|51|55|60|70|77|99)\d{7}$/.test(d)) return null;
  return `+994${d}`;
}

export function issueOtp(
  prev: OtpState | null,
  code: string,
  now: number,
  cfg: OtpConfig,
): { state: OtpState } | { error: OtpError; retryAfterSec?: number } {
  if (prev?.lockedUntil && prev.lockedUntil > now) {
    return { error: "locked", retryAfterSec: Math.ceil((prev.lockedUntil - now) / 1000) };
  }
  if (prev) {
    const sinceLast = (now - prev.issuedAt) / 1000;
    if (sinceLast < cfg.resendCooldownSec) {
      return { error: "cooldown", retryAfterSec: Math.ceil(cfg.resendCooldownSec - sinceLast) };
    }
    if (prev.sends >= cfg.maxResends + 1) return { error: "too_many_sends" };
  }
  return {
    state: {
      code,
      issuedAt: now,
      expiresAt: now + cfg.ttlSec * 1000,
      attempts: 0,
      sends: (prev?.sends ?? 0) + 1,
      lockedUntil: null,
    },
  };
}

export function verifyOtp(
  state: OtpState | null,
  input: string,
  now: number,
  cfg: OtpConfig,
): { ok: true } | { ok: false; error: OtpError; state: OtpState | null } {
  if (!state) return { ok: false, error: "no_code", state };
  if (state.lockedUntil && state.lockedUntil > now) return { ok: false, error: "locked", state };
  if (now > state.expiresAt) return { ok: false, error: "expired", state };
  if (input === state.code) return { ok: true };
  const attempts = state.attempts + 1;
  const locked = attempts >= cfg.maxAttempts;
  return {
    ok: false,
    error: locked ? "locked" : "wrong_code",
    state: { ...state, attempts, lockedUntil: locked ? now + cfg.lockSec * 1000 : null },
  };
}

export const otpErrorMessage: Record<OtpError, string> = {
  cooldown: "Kodu yenidən göndərmək üçün bir az gözləyin.",
  too_many_sends: "Kod göndərmə limiti aşıldı. Sonra yenidən cəhd edin.",
  locked: "Çox sayda səhv cəhd. Hesab müvəqqəti bloklandı.",
  expired: "Kodun müddəti bitib. Yeni kod tələb edin.",
  wrong_code: "Kod yanlışdır.",
  no_code: "Əvvəlcə kod tələb edin.",
};
