import { createClient } from "@/lib/supabase/server";
import { fmtDateTime } from "@/lib/time";
import { bookingAction } from "../actions";

const STATUS: Record<string, string> = { confirmed: "Təsdiqlənib", cancelled: "Ləğv", completed: "Tamamlanıb", no_show: "Gəlmədi" };

export default async function BookingsAdmin() {
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("bookings")
    .select("id, reference, branch_id, car_label, starts_at, price, status, customer_name, customer_phone, cancellation")
    .order("starts_at", { ascending: false })
    .limit(100);
  return (
    <div>
      <h1 className="mb-1 text-2xl text-fg">Rezervasiyalar</h1>
      <p className="mb-6 text-sm text-muted">Vaxtlar Bakı vaxtı ilədir. Ləğv və no-show faizi ləğv siyasətinə görə serverdə hesablanır.</p>
      {!rows?.length ? (
        <p className="text-muted">Hələ rezervasiya yoxdur.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-charcoal text-muted">
              <tr>
                <th className="p-3">Kod</th><th className="p-3">Filial</th><th className="p-3">Müştəri</th><th className="p-3">Avtomobil</th>
                <th className="p-3">Başlanğıc</th><th className="p-3">Məbləğ</th><th className="p-3">Status</th><th className="p-3">Əməliyyat</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-line align-top text-fg">
                  <td className="p-3">{r.reference}</td>
                  <td className="p-3">{r.branch_id}</td>
                  <td className="p-3">{r.customer_name}<br /><span className="text-xs text-muted">{r.customer_phone}</span></td>
                  <td className="p-3">{r.car_label}</td>
                  <td className="p-3 whitespace-nowrap">{fmtDateTime(new Date(r.starts_at).getTime())}</td>
                  <td className="p-3">{r.price} ₼</td>
                  <td className="p-3">
                    {STATUS[r.status] ?? r.status}
                    {r.cancellation && (
                      <span className="block text-xs text-muted">
                        tutulma {r.cancellation.deductionPct}% · qaytarma {r.cancellation.refund} ₼
                      </span>
                    )}
                  </td>
                  <td className="p-3">
                    {r.status === "confirmed" && (
                      <form action={bookingAction} className="flex flex-wrap gap-2">
                        <input type="hidden" name="id" value={r.id} />
                        <button name="action" value="complete" className="rounded-md border border-line px-2 py-1 text-xs hover:border-gold">Tamamlandı</button>
                        <button name="action" value="cancel" className="rounded-md border border-line px-2 py-1 text-xs hover:border-gold">Ləğv et</button>
                        <button name="action" value="no_show" className="rounded-md border border-line px-2 py-1 text-xs hover:border-gold">Gəlmədi</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
