import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updatePricing, toggleService } from "../actions";
import { ImageUploader } from "./ImageUploader";

const CATS = ["sedan", "crossover", "suv"] as const;
const LABEL = { sedan: "Sedan", crossover: "Krossover", suv: "SUV" } as const;
const inp = "h-9 w-20 rounded-md border border-line bg-ink px-2 text-sm text-fg";

export default async function ServicesAdmin() {
  const supabase = await createClient();
  const { data: me } = await supabase.from("staff").select("role").maybeSingle();
  if (me?.role !== "super_admin") redirect("/admin");
  const [{ data: services }, { data: pricing }] = await Promise.all([
    supabase.from("services").select("id, name, kind, is_active, image_url").order("sort_order"),
    supabase.from("service_pricing").select("service_id, vehicle_category, price, duration_min"),
  ]);
  if (!services) redirect("/admin");
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-3">
        <h1 className="text-2xl text-fg">Xidmətlər və qiymətlər</h1>
        <Link href="/admin/services/new" className="rounded-lg bg-gold px-4 py-2 text-sm text-ink">Yeni xidmət</Link>
      </div>
      <p className="mb-6 text-sm text-muted">Qiymət (₼) və müddət (dəq.) kateqoriya üzrə dəyişdirilir. Hər dəyişiklik audit jurnalına yazılır. Bu qiymətlər hələ demo dəyərlərdir.</p>
      <div className="space-y-4">
        {services.map((s) => (
          <section key={s.id} className="rounded-xl border border-line bg-charcoal p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-fg">
                {s.name} <span className="text-xs text-muted">({s.kind === "car_wash" ? "Yuma" : "Detailing"})</span>
              </h2>
              <div className="flex items-center gap-2">
              <Link
                href={`/admin/services/${s.id}`}
                className="rounded-md border border-gold/60 px-3 py-1 text-xs text-gold hover:bg-gold hover:text-ink"
              >
                Redaktə / şəkil yüklə
              </Link>
              <form action={toggleService}>
                <input type="hidden" name="id" value={s.id} />
                <input type="hidden" name="active" value={String(!s.is_active)} />
                <button className={"rounded-full border px-3 py-1 text-xs " + (s.is_active ? "border-gold/60 text-gold" : "border-line text-muted")}>
                  {s.is_active ? "Aktiv" : "Deaktiv"}
                </button>
              </form>
              </div>
            </div>
            <div className="mb-4 rounded-lg border border-line bg-ink p-3">
              <ImageUploader serviceId={s.id} imageUrl={s.image_url} />
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {CATS.map((c) => {
                const p = pricing?.find((x) => x.service_id === s.id && x.vehicle_category === c);
                if (!p) return <p key={c} className="text-sm text-muted">{LABEL[c]}: tətbiq olunmur</p>;
                return (
                  <form key={c} action={updatePricing} className="flex flex-wrap items-end gap-2">
                    <input type="hidden" name="service_id" value={s.id} />
                    <input type="hidden" name="vehicle_category" value={c} />
                    <span className="w-full text-xs text-muted">{LABEL[c]}</span>
                    <input className={inp} name="price" type="number" min={0} step="0.01" defaultValue={p.price} aria-label={`${LABEL[c]} qiymət`} />
                    <input className={inp} name="duration_min" type="number" min={1} step={1} defaultValue={p.duration_min} aria-label={`${LABEL[c]} müddət`} />
                    <button className="h-9 rounded-md bg-gold px-3 text-sm text-ink">Saxla</button>
                  </form>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
