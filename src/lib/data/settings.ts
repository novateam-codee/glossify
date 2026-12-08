/** Editable site texts, contact details and banners (table `site_settings`, edited in /admin/site). */
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { siteConfig } from "@/config/site";
import { t } from "@/lib/i18n";

export const SETTING_DEFAULTS = {
  hero_eyebrow: t.home.heroEyebrow,
  hero_title: t.home.heroTitle,
  hero_text: t.home.heroText,
  hero_cta_primary: t.home.ctaServices,
  hero_cta_secondary: "Avtomobilini fərdiləşdir",
  hero_image_url: "/stitch/hero.jpg",
  banner_enabled: "true",
  banner_text: t.footer.demoBanner,
  banner_link: "",
  phone: siteConfig.contact.phone,
  email: siteConfig.contact.email,
  whatsapp: "",
  instagram: "",
  facebook: "",
  tiktok: "",
  address: `${siteConfig.city}, ${siteConfig.country}`,
  work_hours: "24/7 — həftənin 7 günü",
  footer_about: t.footer.about,
} as const;

export type SettingKey = keyof typeof SETTING_DEFAULTS;
export type SiteSettings = Record<SettingKey, string>;

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data } = await s.from("site_settings").select("id, value");
  const out: SiteSettings = { ...SETTING_DEFAULTS };
  for (const row of data ?? []) {
    if (row.id in out && row.value.trim() !== "") out[row.id as SettingKey] = row.value;
  }
  return out;
}

/**
 * WhatsApp link (opens the app on phones, WhatsApp Web on desktop). Accepts a phone number or a full link;
 * falls back to the main phone when no WhatsApp number is set.
 */
export function waHref(s: SiteSettings): string {
  const v = (s.whatsapp || s.phone).trim();
  if (/^https?:\/\//i.test(v)) return v;
  const digits = v.replace(/\D/g, "").replace(/^00/, "");
  const text = encodeURIComponent("Salam, Glossify ilə əlaqə saxlamaq istəyirəm.");
  return `https://wa.me/${digits}?text=${text}`;
}

/** "+994 50 123 45 67" -> "tel:+994501234567" */
export function telHref(phone: string) {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}
