import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deleteGalleryItem } from "./actions";
import { NewGalleryForm, ReplaceImage } from "./GalleryForms";

function Thumb({ url, label }: { url: string | null; label: string }) {
  return (
    <div>
      <p className="mb-1 text-xs uppercase tracking-wider text-muted">{label}</p>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={label} className="aspect-[4/3] w-full rounded-md border border-line object-cover" />
      ) : (
        <div className="flex aspect-[4/3] w-full items-center justify-center rounded-md border border-dashed border-line text-xs text-muted">
          Şəkil yoxdur
        </div>
      )}
    </div>
  );
}

export default async function GalleryAdmin() {
  const supabase = await createClient();
  const { data: me } = await supabase.from("staff").select("role").maybeSingle();
  if (me?.role !== "super_admin") redirect("/admin");
  const [{ data: items }, { data: cats }] = await Promise.all([
    supabase.from("gallery_items").select("id, title, category, before_url, after_url, is_demo").order("id", { ascending: false }),
    supabase.from("gallery_categories").select("id, name"),
  ]);
  const catName = new Map((cats ?? []).map((c) => [c.id, c.name]));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl text-fg">Qalereya — əvvəl / sonra</h1>
        <p className="mt-1 text-sm text-muted">Yüklənən şəkillər həm ana səhifədə, həm də /gallery səhifəsində görünür.</p>
      </div>

      <NewGalleryForm categories={cats ?? []} />

      <ul className="grid gap-5 lg:grid-cols-2">
        {(items ?? []).map((g) => (
          <li key={g.id} className="space-y-4 rounded-lg border border-line bg-charcoal p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-medium text-fg">{g.title}</h3>
                <p className="text-xs text-muted">
                  {catName.get(g.category) ?? g.category}
                  {g.is_demo && " · demo (şəkil yüklənməyib)"}
                </p>
              </div>
              <form action={deleteGalleryItem}>
                <input type="hidden" name="id" value={g.id} />
                <button className="rounded-md border border-red-400/50 px-3 py-1 text-xs text-red-400">Sil</button>
              </form>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Thumb url={g.before_url} label="Əvvəl" />
              <Thumb url={g.after_url} label="Sonra" />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <ReplaceImage id={g.id} side="before" label="“Əvvəl”i dəyiş" />
              <ReplaceImage id={g.id} side="after" label="“Sonra”nı dəyiş" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
