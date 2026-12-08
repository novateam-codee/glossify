import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getSiteSettings, telHref, waHref } from "@/lib/data/settings";
import { t } from "@/lib/i18n";
import { Logo } from "@/components/ui/Logo";
import { Container } from "@/components/ui/layout";

const navigation = [
  { href: "/", label: "Ana səhifə" },
  { href: "/configurator", label: t.nav.configurator },
  { href: "/queue", label: t.nav.queue },
  { href: "/gallery", label: t.nav.gallery },
  { href: "/reviews", label: t.nav.reviews },
  { href: "/about", label: t.nav.about },
  { href: "/contact", label: t.nav.contact },
];

const services = [
  { href: "/services/car-wash", label: "Yuma paketləri" },
  { href: "/services/detailing", label: "Detailing" },
  { href: "/booking", label: "Rezervasiya" },
  { href: "/booking/manage", label: "Rezervasiyam" },
  { href: "/credit", label: "Hissə-hissə ödəniş" },
  { href: "/faq", label: t.nav.faq },
];

const linkClass = "text-fg/85 hover:text-gold";
const heading = "mb-4 text-sm font-semibold text-fg";

export async function Footer() {
  const s = await getSiteSettings();
  const socials = [
    { label: "Instagram", href: s.instagram },
    { label: "Facebook", href: s.facebook },
    { label: "TikTok", href: s.tiktok },
    { label: "WhatsApp", href: waHref(s) },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  return (
    <footer className="border-t border-line bg-charcoal">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm text-muted">{s.footer_about}</p>
          <p className="mt-3 text-sm text-gold">{s.work_hours}</p>
        </div>
        <div>
          <h3 className={heading}>Naviqasiya</h3>
          <ul className="space-y-2.5 text-sm">
            {navigation.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className={linkClass}>
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className={heading}>Xidmətlər</h3>
          <ul className="space-y-2.5 text-sm">
            {services.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className={linkClass}>
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className={heading}>Sumqayıt studiyaları</h3>
          <ul className="space-y-3 text-sm text-fg/85">
            <li className="flex items-center gap-2">
              <Phone size={16} className="shrink-0 text-gold" aria-hidden />
              <a href={telHref(s.phone)} className="hover:text-gold">
                {s.phone}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail size={16} className="shrink-0 text-gold" aria-hidden />
              <a href={`mailto:${s.email}`} className="hover:text-gold">
                {s.email}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={16} className="shrink-0 text-gold" aria-hidden />
              {s.address}
            </li>
          </ul>
          {socials.length > 0 && (
            <ul className="mt-4 flex gap-4 text-sm">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
      <div className="border-t border-line">
        <Container className="flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:justify-between">
          <span>
            © {siteConfig.copyrightYear} {siteConfig.name}. {t.footer.rights}
          </span>
          {s.banner_enabled === "true" && s.banner_text && <span className="text-gold/80">{s.banner_text}</span>}
        </Container>
      </div>
    </footer>
  );
}
