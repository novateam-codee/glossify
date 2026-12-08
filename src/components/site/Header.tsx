"use client";

import { Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { Container } from "@/components/ui/layout";

const links = [
  { href: "/services", label: t.nav.services },
  { href: "/queue", label: t.nav.queue },
  { href: "/booking", label: t.nav.booking },
  { href: "/configurator", label: t.nav.configurator },
  { href: "/credit", label: t.nav.credit },
  { href: "/branches", label: t.nav.branches },
  { href: "/gallery", label: t.nav.gallery },
  { href: "/reviews", label: t.nav.reviews },
  { href: "/contact", label: t.nav.contact },
  { href: "/account", label: t.nav.account },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between sm:h-20">
        <Logo />
        <nav aria-label="Əsas menyu" className="hidden items-center gap-5 xl:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={cn(
                "text-sm transition-colors hover:text-gold",
                isActive(l.href) ? "text-gold" : "text-fg/85",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <a
            href={siteConfig.contact.phoneHref}
            className="hidden items-center gap-2 text-sm text-fg/85 hover:text-gold 2xl:flex"
          >
            <Phone size={16} aria-hidden /> {siteConfig.contact.phone}
          </a>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.close : t.nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </Container>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobil menyu"
          className="fixed inset-x-0 top-16 bottom-0 z-30 overflow-y-auto border-t border-line bg-ink xl:hidden"
        >
          <Container className="flex flex-col py-6">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "border-b border-line py-4 font-display text-2xl",
                  isActive(l.href) ? "text-gold" : "text-fg",
                )}
              >
                {l.label}
              </Link>
            ))}
            <a href={siteConfig.contact.phoneHref} className="mt-6 flex items-center gap-2 text-gold">
              <Phone size={18} aria-hidden /> {siteConfig.contact.phone}
            </a>
          </Container>
        </nav>
      )}
    </header>
  );
}
