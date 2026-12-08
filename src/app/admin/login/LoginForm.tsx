"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

const field = "h-11 w-full rounded-lg border border-line bg-ink px-3 text-sm text-fg outline-none focus:border-gold";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "error" | "ok"; text: string } | null>(() => {
    const e = params.get("e");
    if (e === "link") return { type: "error", text: "Link etibarsızdır və ya vaxtı bitib. Yenidən sorğu göndərin." };
    if (e === "noaccess") return { type: "error", text: "Bu hesabın idarəetmə panelinə giriş icazəsi yoxdur." };
    return null;
  });

  async function signIn(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true);
    setMsg(null);
    const { error } = await createClient().auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return setMsg({ type: "error", text: "Email və ya parol yanlışdır." });
    router.replace("/admin");
    router.refresh();
  }

  async function sendLink() {
    if (!email.trim()) return setMsg({ type: "error", text: "Əvvəlcə email daxil edin." });
    setBusy(true);
    const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin/auth/callback?next=/admin/set-password`,
    });
    setBusy(false);
    setMsg(
      error
        ? { type: "error", text: "Link göndərilə bilmədi. Bir az sonra yenidən cəhd edin." }
        : { type: "ok", text: "Əgər bu email qeydiyyatdadırsa, parol təyini linki göndərildi. Linki eyni brauzerdə açın." },
    );
  }

  return (
    <form onSubmit={signIn} className="space-y-4">
      <label className="block text-sm">
        <span className="mb-1 block text-muted">Email</span>
        <input className={field} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-muted">Parol</span>
        <input className={field} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {msg && (
        <p role="status" className={msg.type === "error" ? "text-sm text-red-400" : "text-sm text-gold"}>
          {msg.text}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={busy}>
        Daxil ol
      </Button>
      <button type="button" onClick={sendLink} disabled={busy} className="w-full text-center text-sm text-muted hover:text-gold">
        Parolu təyin et / unutmuşam
      </button>
    </form>
  );
}
