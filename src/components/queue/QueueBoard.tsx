"use client";

import { AlertTriangle, CheckCircle2, Clock, Wrench } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badges";
import { Button } from "@/components/ui/Button";
import { fmtTime, useNow } from "@/lib/demo/useNow";
import { estimateStart, freeBays, type Bay } from "@/lib/domain/queue";
import { getQueueSnapshot, joinQueue, leaveQueue, type QueueSnapshot } from "@/lib/queue/actions";
import { normalizeAzPhone } from "@/lib/domain/otp";
import { getPricing } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";
import type { Branch, Service, VehicleCategory } from "@/types";

const field =
  "w-full rounded-lg border border-line bg-graphite px-4 py-3 text-fg placeholder:text-muted/70 focus:border-gold focus:outline-none";

const statusUi = {
  available: { label: "Boşdur", cls: "border-ok/50 text-ok", icon: CheckCircle2 },
  busy: { label: "Məşğul", cls: "border-warn/50 text-warn", icon: Clock },
  maintenance: { label: "Təmirdə", cls: "border-bad/50 text-bad", icon: Wrench },
} as const;

function BayCard({ bay, now }: { bay: Bay; now: number }) {
  const ui = statusUi[bay.status];
  const Icon = ui.icon;
  const c = bay.current;
  const left = c ? Math.max(0, Math.ceil((c.estEnd - now) / 60_000)) : 0;
  return (
    <div className={cn("rounded-[var(--radius-card)] border bg-charcoal p-5", ui.cls.split(" ")[0])}>
      <div className="flex items-center justify-between">
        <h3 className="font-display text-xl text-fg">Yuma yeri {bay.number}</h3>
        <span className={cn("inline-flex items-center gap-1.5 text-sm font-medium", ui.cls.split(" ")[1])}>
          <Icon size={16} aria-hidden /> {ui.label}
        </span>
      </div>
      {bay.status === "busy" && c && (
        <dl className="mt-4 space-y-1 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Avtomobil</dt><dd>{c.vehicleLabel}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Xidmət</dt><dd className="text-right">{c.serviceName}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Başlayıb</dt><dd>{fmtTime(c.startedAt)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Təxmini bitmə</dt><dd>{fmtTime(c.estEnd)} ({left > 0 ? `~${left} dəq` : "tezliklə"})</dd></div>
        </dl>
      )}
      {bay.status === "available" && <p className="mt-4 text-sm text-muted">Dərhal xidmət almaq olar.</p>}
      {bay.status === "maintenance" && <p className="mt-4 text-sm text-muted">Bu yer müvəqqəti istifadə olunmur.</p>}
    </div>
  );
}

export function QueueBoard({ branches, services }: { branches: Branch[]; services: Service[] }) {
  const clock = useNow(5000);
  const [snap, setSnap] = useState<QueueSnapshot | null>(null);
  const [offset, setOffset] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);
  const [working, setWorking] = useState(false);
  const [myEntry, setMyEntry] = useState<{ id: string; phone: string } | null>(null);
  const now = clock === null ? null : clock + offset;
  const [branchId, setBranchId] = useState(branches[0].id);
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [vehicle, setVehicle] = useState<VehicleCategory>("sedan");
  const [carLabel, setCarLabel] = useState("");
  const [plate, setPlate] = useState("");
  const [phone, setPhone] = useState("");
  const [bayPref, setBayPref] = useState<string>("auto");
  const [error, setError] = useState<string | null>(null);
  const [joined, setJoined] = useState<{ branchName: string; startAt: number; waitMin: number } | null>(null);

  // Live queue: poll the database snapshot (the staff panel changes it). Server clock avoids device clock drift.
  useEffect(() => {
    let alive = true;
    const load = () =>
      getQueueSnapshot().then((d) => {
        if (!alive) return;
        if (!d) return setLoadFailed(true);
        setLoadFailed(false);
        setSnap(d);
        setOffset(d.serverNow - Date.now());
      });
    void load();
    const id = setInterval(load, 5000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const service = services.find((x) => x.id === serviceId);
  const pricing = service ? getPricing(service, vehicle) : null;

  const branchData = useMemo(
    () =>
      branches.map((b) => {
        const bays = (snap?.bays ?? []).filter((x) => x.branchId === b.id).sort((a, c) => a.number - c.number);
        const entries = (snap?.entries ?? []).filter((e) => e.branchId === b.id);
        const est = now && pricing ? estimateStart(bays, entries, pricing.durationMin, now) : null;
        return { branch: b, bays, entries, est, free: freeBays(bays).length };
      }),
    [branches, snap, now, pricing],
  );

  if (!snap || now === null) {
    return loadFailed ? (
      <p role="alert" className="rounded-lg border border-bad/50 bg-bad/10 p-5 text-sm">Növbə məlumatı yüklənmədi. Səhifəni yeniləyin.</p>
    ) : (
      <div className="h-96 animate-pulse rounded-[var(--radius-card)] bg-charcoal" aria-busy />
    );
  }

  const current = branchData.find((d) => d.branch.id === branchId)!;
  const waiting = current.entries.filter((e) => e.status === "waiting");
  const allBusy = current.free === 0;
  const alternatives = branchData
    .filter((d) => d.branch.id !== branchId && d.est && (d.est.waitMin < (current.est?.waitMin ?? Infinity)))
    .sort((a, b) => a.est!.waitMin - b.est!.waitMin);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const p = normalizeAzPhone(phone);
    if (!p) return setError("Telefon nömrəsi yanlışdır (məs. 050 123 45 67).");
    if (!service || !pricing) return setError("Xidmət və avtomobil növünü seçin.");
    if (carLabel.trim().length < 2) return setError("Avtomobil marka/modelini yazın.");
    if (plate.trim().length < 4) return setError("Dövlət nömrəsini yazın.");
    if (!current.est) return setError("Bu filialda hazırda istifadə olunan yuma yeri yoxdur.");
    const est = current.est;
    setWorking(true);
    const res = await joinQueue({
      branchId,
      serviceId: service.id,
      vehicle,
      car: carLabel.trim(),
      plate: plate.trim(),
      phone: p,
      preferredBayId: bayPref === "auto" ? null : bayPref,
    });
    setWorking(false);
    if (!res.ok) return setError(res.error);
    setMyEntry(res.status === "waiting" ? { id: res.entryId, phone: p } : null);
    setJoined({ branchName: current.branch.name, startAt: est.startAt, waitMin: res.status === "in_service" ? 0 : est.waitMin });
    setCarLabel("");
    setPlate("");
    void getQueueSnapshot().then((d) => d && (setSnap(d), setOffset(d.serverNow - Date.now())));
  };

  const leave = async () => {
    if (!myEntry) return;
    setWorking(true);
    const res = await leaveQueue(myEntry.id, myEntry.phone);
    setWorking(false);
    if (!res.ok) return setError(res.error);
    setMyEntry(null);
    setJoined(null);
    void getQueueSnapshot().then((d) => d && (setSnap(d), setOffset(d.serverNow - Date.now())));
  };

  return (
    <div className="space-y-8">
      <p className="rounded-lg border border-gold/40 bg-gold/10 p-4 text-sm text-gold">
        Canlı növbə: məlumat hər 5 saniyədən bir yenilənir və filial işçiləri tərəfindən idarə olunur. Ödəniş filialda aparılır. Telefon nömrəsi hələ SMS ilə təsdiqlənmir (demo).
      </p>

      <div role="tablist" aria-label="Filial seçimi" className="flex flex-wrap gap-2">
        {branchData.map((d) => (
          <button
            key={d.branch.id}
            role="tab"
            aria-selected={branchId === d.branch.id}
            onClick={() => { setBranchId(d.branch.id); setBayPref("auto"); setJoined(null); }}
            className={cn(
              "rounded-full border px-5 py-2.5 text-sm transition-colors",
              branchId === d.branch.id ? "border-gold bg-gold text-ink" : "border-line hover:border-gold/60",
            )}
          >
            {d.branch.name.replace("Glossify ", "")} · {d.free > 0 ? `${d.free} boş` : "dolu"}
          </button>
        ))}
      </div>

      {allBusy ? (
        <div className="flex gap-3 rounded-[var(--radius-card)] border border-warn/50 bg-warn/10 p-5">
          <AlertTriangle className="mt-0.5 shrink-0 text-warn" aria-hidden />
          <div>
            <p className="font-medium">Bütün yuma yerləri məşğuldur.</p>
            <p className="text-sm text-muted">
              Təxmini gözləmə: {current.est ? `${current.est.waitMin} dəqiqə` : "bu filialda aktiv yer yoxdur"}. Növbədə {waiting.length} avtomobil var.
            </p>
            {alternatives.length > 0 && (
              <div className="mt-3 text-sm">
                <p className="text-fg">Daha az gözləmə olan filiallar:</p>
                <ul className="mt-1 flex flex-wrap gap-2">
                  {alternatives.map((a) => (
                    <li key={a.branch.id}>
                      <button
                        className="rounded-full border border-gold/60 px-3 py-1 text-gold hover:bg-gold/10"
                        onClick={() => { setBranchId(a.branch.id); setBayPref("auto"); }}
                      >
                        {a.branch.name} — {a.est!.waitMin === 0 ? "boş yer var" : `~${a.est!.waitMin} dəq`}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      ) : (
        <p className="flex items-center gap-2 text-ok"><CheckCircle2 size={18} aria-hidden /> {current.free} yuma yeri boşdur.</p>
      )}

      <div className="grid gap-5 md:grid-cols-3">
        {current.bays.map((b) => <BayCard key={b.id} bay={b} now={now} />)}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <section className="rounded-[var(--radius-card)] border border-line bg-charcoal p-6">
          <h2 className="font-display text-2xl">Növbə ({waiting.length})</h2>
          {waiting.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Növbədə gözləyən avtomobil yoxdur.</p>
          ) : (
            <ol className="mt-4 space-y-3 text-sm">
              {waiting.sort((a, b) => a.createdAt - b.createdAt).map((e, i) => (
                <li key={e.id} className="flex items-center justify-between rounded-lg bg-graphite px-4 py-3">
                  <span><span className="mr-2 text-gold">{i + 1}.</span>{e.vehicleLabel}</span>
                  <Badge>{e.serviceName}</Badge>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="rounded-[var(--radius-card)] border border-line bg-charcoal p-6">
          <h2 className="font-display text-2xl">Növbəyə qoşul</h2>
          <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="q-service" className="mb-1.5 block text-sm">Xidmət</label>
              <select id="q-service" className={field} value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                {services.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="q-veh" className="mb-1.5 block text-sm">{t.common.vehicle}</label>
              <select id="q-veh" className={field} value={vehicle} onChange={(e) => setVehicle(e.target.value as VehicleCategory)}>
                {(["sedan", "crossover", "suv"] as const).map((v) => <option key={v} value={v}>{t.vehicle[v]}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="q-bay" className="mb-1.5 block text-sm">Yuma yeri</label>
              <select id="q-bay" className={field} value={bayPref} onChange={(e) => setBayPref(e.target.value)}>
                <option value="auto">Ən yaxın boş yer</option>
                {current.bays.filter((b) => b.status === "available").map((b) => (
                  <option key={b.id} value={b.id}>Yuma yeri {b.number} (boş)</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="q-car" className="mb-1.5 block text-sm">Marka / model</label>
              <input id="q-car" className={field} value={carLabel} onChange={(e) => setCarLabel(e.target.value)} maxLength={40} placeholder="Toyota Camry" />
            </div>
            <div>
              <label htmlFor="q-plate" className="mb-1.5 block text-sm">Dövlət nömrəsi</label>
              <input id="q-plate" className={field} value={plate} onChange={(e) => setPlate(e.target.value)} maxLength={12} placeholder="10-AA-123" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="q-phone" className="mb-1.5 block text-sm">Telefon</label>
              <input id="q-phone" type="tel" className={field} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="050 123 45 67" autoComplete="tel" />
              <p className="mt-1 text-xs text-muted">Real versiyada nömrə SMS kodu ilə təsdiqlənəcək (hazırda demo).</p>
            </div>
            {pricing && (
              <p className="text-sm text-muted sm:col-span-2">
                Təxmini müddət: <span className="text-fg">{pricing.durationMin} dəq</span>
                {current.est && <> · Təxmini başlanğıc: <span className="text-fg">{current.est.waitMin === 0 ? "dərhal" : fmtTime(current.est.startAt)}</span></>}
              </p>
            )}
            {error && <p role="alert" className="text-sm text-bad sm:col-span-2">{error}</p>}
            <div className="sm:col-span-2"><Button type="submit" size="lg" disabled={working}>Növbəyə qoşul</Button></div>
          </form>
          {joined && (
            <p role="status" className="mt-4 rounded-lg border border-ok/50 bg-ok/10 p-4 text-sm text-ok">
              {joined.branchName} filialı növbəsinə əlavə olundunuz. {joined.waitMin === 0 ? "Yuma yeri sizin üçün ayrıldı." : `Təxmini başlanğıc: ${fmtTime(joined.startAt)} (~${joined.waitMin} dəq).`}
              {myEntry && (
                <button type="button" onClick={() => void leave()} disabled={working} className="ml-3 underline hover:text-fg">
                  Növbədən çıx
                </button>
              )}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
