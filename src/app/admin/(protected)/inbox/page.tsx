import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fmtDateTime } from "@/lib/time";
import { handleMessage, moderateReview } from "../actions";

const btn = "rounded-md border border-line px-2 py-1 text-xs hover:border-gold";

export default async function InboxPage() {
  const supabase = await createClient();
  const { data: me } = await supabase.from("staff").select("role").maybeSingle();
  if (me?.role !== "super_admin") redirect("/admin");
  const [{ data: msgs }, { data: reviews }] = await Promise.all([
    supabase.from("contact_messages").select("id, name, phone, message, is_handled, created_at").order("created_at", { ascending: false }).limit(50),
    supabase.from("reviews").select("id, author_name, rating, text, is_published, is_demo, created_at").eq("is_demo", false).order("created_at", { ascending: false }).limit(50),
  ]);
  return (
    <div className="space-y-10">
      <section>
        <h1 className="mb-4 text-2xl text-fg">Müraciətlər</h1>
        {!msgs?.length ? <p className="text-muted">Müraciət yoxdur.</p> : (
          <ul className="space-y-3">
            {msgs.map((m) => (
              <li key={m.id} className="rounded-xl border border-line bg-charcoal p-4 text-sm">
                <div className="flex justify-between gap-3">
                  <p className="text-fg">{m.name} · {m.phone}</p>
                  <p className="text-xs text-muted">{fmtDateTime(new Date(m.created_at).getTime())}</p>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-fg/90">{m.message}</p>
                <form action={handleMessage} className="mt-3">
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="handled" value={String(!m.is_handled)} />
                  <button className={btn}>{m.is_handled ? "Açıq et" : "Baxıldı"}</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="mb-4 text-2xl text-fg">Rəylər (moderasiya)</h2>
        {!reviews?.length ? <p className="text-muted">Yeni rəy yoxdur.</p> : (
          <ul className="space-y-3">
            {reviews.map((r) => (
              <li key={r.id} className="rounded-xl border border-line bg-charcoal p-4 text-sm">
                <p className="text-fg">{r.author_name} · {r.rating}/5 · {r.is_published ? "dərc olunub" : "gözləyir"}</p>
                <p className="mt-2 whitespace-pre-wrap text-fg/90">{r.text}</p>
                <form action={moderateReview} className="mt-3">
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="publish" value={String(!r.is_published)} />
                  <button className={btn}>{r.is_published ? "Gizlət" : "Dərc et"}</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
