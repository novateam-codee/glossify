import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ServiceForm, type SubOption } from "../ServiceForm";

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: me } = await supabase.from("staff").select("role").maybeSingle();
  if (me?.role !== "super_admin") redirect("/admin");
  const [{ data: svc }, { data: pr }, { data: cats }, { data: subs }] = await Promise.all([
    supabase.from("services").select("*").eq("id", id).maybeSingle(),
    supabase.from("service_pricing").select("vehicle_category, price, duration_min").eq("service_id", id),
    supabase.from("service_categories").select("id, name, kind").order("sort_order"),
    supabase.from("service_subcategories").select("id, name, category_id").order("sort_order"),
  ]);
  if (!svc) notFound();
  const options: SubOption[] = (subs ?? []).flatMap((s) => {
    const c = cats?.find((x) => x.id === s.category_id);
    return c ? [{ id: s.id, name: s.name, categoryName: c.name, kind: c.kind }] : [];
  });
  const prices: Record<string, { price: number; duration: number }> = {};
  for (const p of pr ?? []) prices[p.vehicle_category] = { price: Number(p.price), duration: p.duration_min };
  return (
    <div>
      <h1 className="mb-6 text-2xl text-fg">Xidməti redaktə et</h1>
      <ServiceForm
        subs={options}
        initial={{
          id: svc.id,
          slug: svc.slug,
          kind: svc.kind,
          subcategoryId: svc.subcategory_id,
          name: svc.name,
          description: svc.description,
          features: svc.features ?? [],
          isPopular: svc.is_popular,
          isActive: svc.is_active,
          imageUrl: svc.image_url,
          prices,
        }}
      />
    </div>
  );
}
