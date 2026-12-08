import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AuditPage() {
  const supabase = await createClient();
  const { data: me } = await supabase.from("staff").select("role").maybeSingle();
  if (me?.role !== "super_admin") redirect("/admin");
  const { data: logs } = await supabase
    .from("audit_logs")
    .select("id, created_at, actor_role, action, entity, entity_id")
    .order("id", { ascending: false })
    .limit(100);
  return (
    <div>
      <h1 className="mb-6 text-2xl text-fg">Audit jurnalı</h1>
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-charcoal text-muted">
            <tr>
              <th className="p-3">Vaxt (UTC)</th><th className="p-3">Rol</th><th className="p-3">Əməliyyat</th><th className="p-3">Cədvəl</th><th className="p-3">ID</th>
            </tr>
          </thead>
          <tbody>
            {logs?.map((l) => (
              <tr key={l.id} className="border-t border-line text-fg">
                <td className="p-3 whitespace-nowrap">{String(l.created_at).replace("T", " ").slice(0, 19)}</td>
                <td className="p-3">{l.actor_role ?? "sistem"}</td>
                <td className="p-3">{l.action}</td>
                <td className="p-3">{l.entity}</td>
                <td className="p-3">{l.entity_id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
