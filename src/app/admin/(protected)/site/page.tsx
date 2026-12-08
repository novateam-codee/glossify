import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SETTING_DEFAULTS, type SettingKey, type SiteSettings } from "@/lib/data/settings";
import { SiteForm } from "./SiteForm";

export default async function SiteAdmin() {
  const supabase = await createClient();
  const { data: me } = await supabase.from("staff").select("role").maybeSingle();
  if (me?.role !== "super_admin") redirect("/admin");
  const { data } = await supabase.from("site_settings").select("id, value");
  const s: SiteSettings = { ...SETTING_DEFAULTS };
  for (const r of data ?? []) if (r.id in s && r.value.trim() !== "") s[r.id as SettingKey] = r.value;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl text-fg">Ana səhifə və əlaqə</h1>
        <p className="mt-1 text-sm text-muted">Mətnləri, bannerləri və əlaqə məlumatlarını buradan dəyişin. Dəyişikliklər saytda dərhal görünür.</p>
      </div>
      <SiteForm s={s} />
    </div>
  );
}
