import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { t } from "@/lib/i18n";
import { Logo } from "@/components/ui/Logo";
import { Container } from "@/components/ui/layout";

const pages = [
  { href: "/services", label: t.nav.services },
  { href: "/queue", label: t.nav.queue },
  { href: "/booking", label: t.nav.booking },
  { href: "/configurator", label: t.nav.configurator },
  { href: "/credit", label: t.nav.credit },
  { href: "/login", label: t.nav.login },
  { href: "/branches", label: t.nav.branches },
  { href: "/gallery", label: t.nav.gallery },
  { href: "/reviews", label: t.nav.reviews },
  { href: "/about", label: t.nav.about },
  { href: "/faq", label: t.nav.faq },
  { href: "/contact", label: t.nav.contact },
];

export function Footer() {
  const { contact } = siteConfig;
  const socials = [
    { label: "Instagram", href: contact.instagram },
    { label: "Facebook", href: contact.facebook },
    { label: "TikTok", href: contact.tiktok },
    { label: "WhatsApp", href: contact.whatsapp },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  return (
    <footer className="border-t border-line bg-charcoal">
      <Container className="grid gap-10 py-14 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm text-muted">{t.footer.about}</p>
          <p className="mt-3 text-sm text-gold">{t.common.open24}</p>
        </div>
        <div>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold">{t.footer.links}</h3>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {pages.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="text-fg/85 hover:text-gold">
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold">{t.footer.contact}</h3>
          <ul className="space-y-3 text-sm text-fg/85">
            <li className="flex items-center gap-2">
              <Phone size={16} className="text-gold" aria-hidden />
              <a href={contact.phoneHref} className="hover:text-gold">
                {contact.phone}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail size={16} className="text-gold" aria-hidden />
              <a href={`mailto:${contact.email}`} className="hover:text-gold">
                {contact.email}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={16} className="text-gold" aria-hidden />
              {siteConfig.city}, {siteConfig.country}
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
          {siteConfig.isDemoData && <span className="text-gold/80">{t.footer.demoBanner}</span>}
        </Container>
      </div>
    </footer>
  );
}
