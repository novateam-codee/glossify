import { createClient } from "@/lib/supabase/server";
import { fmtTime } from "@/lib/time";
import { bayStatusAction, queueAction } from "../actions";

const btn = "rounded-md border border-line px-2 py-1 text-xs hover:border-gold";

export default async function QueueAdmin() {
  const supabase = await createClient();
  const { data: me } = await supabase.from("staff").select("role, branch_id").maybeSingle();
  const [{ data: branches }, { data: bays }, { data: entries }] = await Promise.all([
    supabase.from("branches").select("id, name").order("sort_order"),
    supabase.from("bays").select("id, branch_id, number, status").eq("kind", "car_wash").order("number"),
    supabase
      .from("queue_entries")
      .select("id, branch_id, bay_id, service_name, duration_min, vehicle_label, plate, phone, status, created_at, started_at")
      .in("status", ["waiting", "in_service"])
      .order("created_at"),
  ]);
  const visible = (branches ?? []).filter((b) => me?.role === "super_admin" || b.id === me?.branch_id);

  return (
    <div>
      <h1 className="mb-1 text-2xl text-fg">Canlı növbə</h1>
      <p className="mb-6 text-sm text-muted">Yuma işi bitəndə «Bitdi» düyməsinə basın: yer boşalır və növbədəki ilk avtomobil avtomatik həmin yerə keçir. Səhifəni yeniləyin ki, yeni qoşulanlar görünsün.</p>
      <div className="space-y-6">
        {visible.map((b) => (
          <section key={b.id} className="rounded-xl border border-line bg-charcoal p-4">
            <h2 className="mb-3 text-fg">{b.name}</h2>
            <div className="grid gap-3 md:grid-cols-3">
              {bays?.filter((x) => x.branch_id === b.id).map((bay) => {
                const cur = entries?.find((e) => e.bay_id === bay.id && e.status === "in_service");
                return (
                  <div key={bay.id} className="rounded-lg border border-line bg-graphite p-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-fg">Yuma yeri {bay.number}</span>
                      <span className="text-muted">{bay.status === "busy" ? "məşğul" : bay.status === "maintenance" ? "təmirdə" : "boş"}</span>
                    </div>
                    {cur && (
                      <div className="mt-2">
                        <p className="text-fg">{cur.vehicle_label} · {cur.plate}</p>
                        <p className="text-xs text-muted">{cur.service_name} · {cur.phone} · başlayıb {cur.started_at ? fmtTime(new Date(cur.started_at).getTime()) : ""}</p>
                        <form action={queueAction} className="mt-2 flex gap-2">
                          <input type="hidden" name="id" value={cur.id} />
                          <button name="action" value="complete" className={btn}>Bitdi</button>
                          <button name="action" value="cancel" className={btn}>Ləğv</button>
                        </form>
                      </div>
                    )}
                    {!cur && bay.status !== "busy" && (
                      <form action={bayStatusAction} className="mt-2">
                        <input type="hidden" name="id" value={bay.id} />
                        {bay.status === "available" ? (
                          <button name="status" value="maintenance" className={btn}>Təmirə al</button>
                        ) : (
                          <button name="status" value="available" className={btn}>Təmirdən çıxar</button>
                        )}
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
            <h3 className="mb-2 mt-4 text-sm text-muted">Gözləyənlər</h3>
            <ul className="space-y-2 text-sm">
              {entries?.filter((e) => e.branch_id === b.id && e.status === "waiting").map((e, i) => (
                <li key={e.id} className="flex items-center justify-between rounded-lg bg-graphite px-3 py-2">
                  <span className="text-fg">{i + 1}. {e.vehicle_label} · {e.plate} <span className="text-xs text-muted">({e.service_name}, {e.phone})</span></span>
                  <form action={queueAction}>
                    <input type="hidden" name="id" value={e.id} />
                    <button name="action" value="cancel" className={btn}>Çıxar</button>
                  </form>
                </li>
              ))}
              {!entries?.some((e) => e.branch_id === b.id && e.status === "waiting") && <li className="text-muted">Növbə boşdur.</li>}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
