import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateModification } from "../actions";

const inp = "w-24 rounded-md border border-line bg-graphite px-2 py-1 text-fg";

export default async function ModificationsAdmin() {
  const supabase = await createClient();
  const { data: me } = await supabase.from("staff").select("role").maybeSingle();
  if (me?.role !== "super_admin") redirect("/admin");
  const { data: mods } = await supabase
    .from("modifications")
    .select("id, grp, name, price_sedan, price_crossover, price_suv, enabled, unavailable_reason")
    .order("grp")
    .order("sort_order");
  const groups = [...new Set(mods?.map((m) => m.grp))];
  return (
    <div className="space-y-8">
      <h1 className="text-2xl text-fg">3D modifikasiyalar</h1>
      {groups.map((g) => (
        <section key={g}>
          <h2 className="mb-3 text-lg text-gold">{g}</h2>
          <ul className="space-y-2">
            {mods?.filter((m) => m.grp === g).map((m) => (
              <li key={`${m.grp}-${m.id}`} className="rounded-xl border border-line bg-charcoal p-3">
                <form action={updateModification} className="flex flex-wrap items-end gap-3 text-sm">
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="grp" value={m.grp} />
                  <span className="w-40 text-fg">{m.name}</span>
                  <label className="text-muted">Sedan <input name="price_sedan" type="number" min={0} step="0.01" defaultValue={m.price_sedan} className={inp} /></label>
                  <label className="text-muted">Krossover <input name="price_crossover" type="number" min={0} step="0.01" defaultValue={m.price_crossover} className={inp} /></label>
                  <label className="text-muted">SUV <input name="price_suv" type="number" min={0} step="0.01" defaultValue={m.price_suv} className={inp} /></label>
                  <label className="flex items-center gap-1 text-fg"><input type="checkbox" name="enabled" defaultChecked={m.enabled} /> Aktiv</label>
                  <label className="text-muted">Qeyri-mövcud səbəbi <input name="unavailable_reason" defaultValue={m.unavailable_reason ?? ""} className="w-56 rounded-md border border-line bg-graphite px-2 py-1 text-fg" /></label>
                  <button className="rounded-md border border-line px-3 py-1 text-fg hover:border-gold">Saxla</button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
