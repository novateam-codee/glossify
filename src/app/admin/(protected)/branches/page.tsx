import { createClient } from "@/lib/supabase/server";
import { updateBranch } from "../actions";

const inp = "w-full rounded-md border border-line bg-graphite px-2 py-1 text-fg";

export default async function BranchesAdmin() {
  const supabase = await createClient();
  const [{ data: me }, { data: branches }, { data: bays }] = await Promise.all([
    supabase.from("staff").select("role").maybeSingle(),
    supabase.from("branches").select("id, name, address, phone, lat, lng, is_placeholder, is_active").order("sort_order"),
    supabase.from("bays").select("id, branch_id, kind, number, status").order("branch_id").order("kind").order("number"),
  ]);
  const isSuper = me?.role === "super_admin";
  return (
    <div>
      <h1 className="mb-6 text-2xl text-fg">Filiallar</h1>
      <div className="grid gap-4 lg:grid-cols-3">
        {branches?.map((b) => (
          <section key={b.id} className="rounded-xl border border-line bg-charcoal p-4">
            {isSuper ? (
              <form action={updateBranch} className="space-y-2 text-sm">
                <input type="hidden" name="id" value={b.id} />
                <label className="block text-muted">Ad<input name="name" defaultValue={b.name} required className={inp} /></label>
                <label className="block text-muted">Ünvan<input name="address" defaultValue={b.address} required className={inp} /></label>
                <label className="block text-muted">Telefon<input name="phone" defaultValue={b.phone ?? ""} className={inp} /></label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block text-muted">Enlik<input name="lat" type="number" step="any" defaultValue={b.lat} required className={inp} /></label>
                  <label className="block text-muted">Uzunluq<input name="lng" type="number" step="any" defaultValue={b.lng} required className={inp} /></label>
                </div>
                <label className="flex items-center gap-2 text-fg"><input type="checkbox" name="is_placeholder" defaultChecked={b.is_placeholder} /> Ünvan placeholder-dir</label>
                <label className="flex items-center gap-2 text-fg"><input type="checkbox" name="is_active" defaultChecked={b.is_active} /> Aktiv</label>
                <button className="rounded-md border border-line px-3 py-1 text-fg hover:border-gold">Saxla</button>
              </form>
            ) : (
              <>
                <h2 className="text-fg">{b.name}</h2>
                <p className="text-sm text-muted">{b.address}</p>
              </>
            )}
            <ul className="mt-3 space-y-1 text-sm">
              {bays?.filter((x) => x.branch_id === b.id).map((x) => (
                <li key={x.id} className="flex justify-between text-fg">
                  <span>{x.kind === "car_wash" ? `Yuma post ${x.number}` : `Detailing post ${x.number}`}</span>
                  <span className="text-muted">{x.status}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
