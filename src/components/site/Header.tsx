"use client";

import { ChevronDown, Menu, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/layout";
import { Logo } from "@/components/ui/Logo";
import { siteConfig } from "@/config/site";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Always visible on desktop. */
const main = [
  { href: "/services", label: t.nav.services },
  { href: "/configurator", label: t.nav.configurator },
  { href: "/queue", label: t.nav.queue },
  { href: "/branches", label: t.nav.branches },
  { href: "/gallery", label: t.nav.gallery },
  { href: "/reviews", label: t.nav.reviews },
  { href: "/contact", label: t.nav.contact },
];
/** Under «Daha çox» on desktop. */
const more = [
  { href: "/about", label: t.nav.about },
  { href: "/credit", label: "Hissə-hissə ödəniş" },
  { href: "/faq", label: t.nav.faq },
  { href: "/booking/manage", label: "Rezervasiyam" },
];
const all = [...main, ...more, { href: "/account", label: t.nav.account }];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const link = (active: boolean) =>
    cn("whitespace-nowrap text-sm transition-colors hover:text-gold", active ? "text-gold" : "text-fg/85");

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4 sm:h-20">
        <Logo />
        <nav aria-label="Əsas menyu" className="hidden items-center gap-5 xl:flex">
          {main.map((l) => (
            <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined} className={link(isActive(l.href))}>
              {l.label}
            </Link>
          ))}
          <div className="relative" onMouseLeave={() => setMoreOpen(false)}>
            <button
              type="button"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((v) => !v)}
              onMouseEnter={() => setMoreOpen(true)}
              className={cn(link(more.some((m) => isActive(m.href))), "inline-flex items-center gap-1")}
            >
              Daha çox <ChevronDown size={14} aria-hidden />
            </button>
            {moreOpen && (
              <div className="absolute right-0 top-full w-56 pt-2">
                <div className="rounded-xl border border-line bg-charcoal p-2 shadow-xl">
                  {more.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => setMoreOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-fg/90 hover:bg-graphite hover:text-gold"
                    >
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/account"
            aria-label={t.nav.account}
            className="hidden h-10 w-10 items-center justify-center rounded-lg border border-line text-fg/85 hover:border-gold hover:text-gold xl:inline-flex"
          >
            <User size={18} aria-hidden />
          </Link>
          <LinkButton href="/booking" size="sm" className="hidden sm:inline-flex">
            Rezervasiya et
          </LinkButton>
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
            {all.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn("border-b border-line py-4 font-display text-2xl", isActive(l.href) ? "text-gold" : "text-fg")}
              >
                {l.label}
              </Link>
            ))}
            <LinkButton href="/booking" size="lg" className="mt-6" onClick={() => setOpen(false)}>
              Rezervasiya et
            </LinkButton>
            <a href={siteConfig.contact.phoneHref} className="mt-4 text-center text-gold">
              {siteConfig.contact.phone}
            </a>
          </Container>
        </nav>
      )}
    </header>
  );
}
