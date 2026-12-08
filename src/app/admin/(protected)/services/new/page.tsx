import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ServiceForm, type SubOption } from "../ServiceForm";

export default async function NewServicePage() {
  const supabase = await createClient();
  const { data: me } = await supabase.from("staff").select("role").maybeSingle();
  if (me?.role !== "super_admin") redirect("/admin");
  const [{ data: cats }, { data: subs }] = await Promise.all([
    supabase.from("service_categories").select("id, name, kind").order("sort_order"),
    supabase.from("service_subcategories").select("id, name, category_id").order("sort_order"),
  ]);
  const options: SubOption[] = (subs ?? []).flatMap((s) => {
    const c = cats?.find((x) => x.id === s.category_id);
    return c ? [{ id: s.id, name: s.name, categoryName: c.name, kind: c.kind }] : [];
  });
  return (
    <div>
      <h1 className="mb-6 text-2xl text-fg">Yeni xidmət</h1>
      <ServiceForm subs={options} />
    </div>
  );
}
