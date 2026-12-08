"use client";

import { Menu, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/layout";
import { Logo } from "@/components/ui/Logo";
import { siteConfig } from "@/config/site";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Desktop navigation, same set and order as the Stitch header. */
const main = [
  { href: "/", label: "Ana səhifə" },
  { href: "/services", label: t.nav.services },
  { href: "/configurator", label: t.nav.configurator },
  { href: "/queue", label: t.nav.queue },
  { href: "/branches", label: t.nav.branches },
  { href: "/gallery", label: t.nav.gallery },
  { href: "/reviews", label: t.nav.reviews },
  { href: "/about", label: t.nav.about },
  { href: "/contact", label: t.nav.contact },
];
/** Extra pages, listed in the mobile menu (and in the footer on desktop). */
const extra = [
  { href: "/credit", label: "Hissə-hissə ödəniş" },
  { href: "/faq", label: t.nav.faq },
  { href: "/booking/manage", label: "Rezervasiyam" },
  { href: "/account", label: t.nav.account },
];
const all = [...main, ...extra];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menuTop, setMenuTop] = useState(64);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const toggle = () => {
    // The menu is a sibling of the header (a backdrop-blur parent would trap `fixed`), so place it under the header.
    if (!open && headerRef.current) setMenuTop(Math.max(0, headerRef.current.getBoundingClientRect().bottom));
    setOpen((v) => !v);
  };

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

  return (
    <>
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-line bg-gradient-to-b from-[#1c1c1e] to-[#141416] backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4 sm:h-20">
        <Logo />
        <nav aria-label="Əsas menyu" className="hidden items-center gap-4 xl:flex 2xl:gap-6">
          {main.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap border-b-2 py-1.5 text-[13px] font-medium transition-colors hover:text-gold 2xl:text-sm",
                  active ? "border-gold text-gold" : "border-transparent text-fg/90",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/account"
            aria-label={t.nav.account}
            className="hidden h-10 w-10 items-center justify-center rounded-md border border-line bg-ink/60 text-fg/85 hover:border-gold hover:text-gold xl:inline-flex"
          >
            <User size={17} aria-hidden />
          </Link>
          <LinkButton href="/booking" size="sm" className="hidden h-10 sm:inline-flex">
            Rezervasiya et
          </LinkButton>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.close : t.nav.menu}
            onClick={toggle}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </Container>
    </header>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobil menyu"
          style={{ top: menuTop }}
          className="fixed inset-x-0 bottom-0 z-30 overflow-y-auto border-t border-line bg-ink xl:hidden"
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
    </>
  );
}
