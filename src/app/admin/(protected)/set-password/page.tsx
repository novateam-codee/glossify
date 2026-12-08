"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

export default function SetPasswordPage() {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 12) return setErr(`Parol ən azı 12 simvol olmalıdır (indi ${pw.length}).`);
    if (pw !== pw2) return setErr("Parollar eyni deyil.");
    setBusy(true);
    const { error } = await createClient().auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setErr(`Parol yenilənmədi: ${error.message}`);
    router.replace("/admin");
    router.refresh();
  }

  const f = "h-11 w-full rounded-lg border border-line bg-ink px-3 text-sm text-fg outline-none focus:border-gold";
  return (
    <form onSubmit={submit} className="max-w-sm space-y-4">
      <h1 className="text-xl text-fg">Parol təyin et</h1>
      <input className={f} type="password" autoComplete="new-password" placeholder="Yeni parol (min. 12 simvol)" value={pw} onChange={(e) => setPw(e.target.value)} />
      <input className={f} type="password" autoComplete="new-password" placeholder="Parolu təkrarlayın" value={pw2} onChange={(e) => setPw2(e.target.value)} />
      <p className="text-xs text-muted">Ən azı 12 simvol. Hər iki xanaya eyni parolu yazın, sonra «Yadda saxla» düyməsinə basın.</p>
      {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
      <Button type="submit" disabled={busy}>Yadda saxla</Button>
    </form>
  );
}
