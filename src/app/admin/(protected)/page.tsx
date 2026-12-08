import { createClient } from "@/lib/supabase/server";

export default async function AdminHome() {
  const supabase = await createClient();
  const count = async (table: string) => (await supabase.from(table).select("*", { count: "exact", head: true })).count ?? 0;
  const [services, bookings, branches, messages] = await Promise.all([
    count("services"),
    count("bookings"),
    count("branches"),
    count("contact_messages"),
  ]);
  const cards = [
    ["Xidmətlər", services],
    ["Rezervasiyalar", bookings],
    ["Filiallar", branches],
    ["Müraciətlər", messages],
  ] as const;
  return (
    <div>
      <h1 className="mb-6 text-2xl text-fg">İcmal</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(([label, n]) => (
          <div key={label} className="rounded-xl border border-line bg-charcoal p-4">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-1 text-3xl text-gold">{n}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">Qeyd: rəqəmlər hesabınızın səlahiyyətinə uyğun filtrlənir.</p>
    </div>
  );
}
