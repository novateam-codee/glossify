"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button, LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/layout";
import { demo, useDemo } from "@/lib/demo/store";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/account", label: "Ümumi baxış" },
  { href: "/account/orders", label: "Sifarişlər" },
  { href: "/account/payments", label: "Ödənişlər və geri qaytarmalar" },
  { href: "/account/credit", label: "Kredit müraciətləri" },
  { href: "/account/cars", label: "Avtomobillərim" },
  { href: "/account/favorites", label: "Sevimli xidmətlər" },
  { href: "/account/profile", label: "Profil" },
];

export function AccountShell({ children }: { children: React.ReactNode }) {
  const s = useDemo();
  const pathname = usePathname();

  if (!s.loaded) {
    return <Container className="py-20"><div className="h-64 animate-pulse rounded-[var(--radius-card)] bg-charcoal" aria-busy /></Container>;
  }
  if (!s.session) {
    return (
      <Container className="max-w-md py-24 text-center">
        <h1 className="font-display text-3xl">Hesaba daxil olun</h1>
        <p className="mt-3 text-muted">Bu səhifə yalnız daxil olmuş müştərilər üçündür.</p>
        <LinkButton href={`/login?next=${encodeURIComponent(pathname)}`} className="mt-6">Daxil ol</LinkButton>
      </Container>
    );
  }
  return (
    <Container className="grid gap-8 py-12 lg:grid-cols-[260px_1fr]">
      <aside className="space-y-4">
        <div className="rounded-[var(--radius-card)] border border-line bg-charcoal p-5">
          <p className="text-xs uppercase tracking-wider text-muted">Hesab</p>
          <p className="mt-1 font-display text-xl">{s.session.name || "Müştəri"}</p>
          <p className="text-sm text-muted">{s.session.phone}</p>
        </div>
        <nav aria-label="Hesab menyusu" className="flex gap-2 overflow-x-auto lg:flex-col">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={pathname === n.href ? "page" : undefined}
              className={cn("shrink-0 rounded-lg border px-4 py-2.5 text-sm", pathname === n.href ? "border-gold bg-gold/10 text-gold" : "border-line hover:border-gold/60")}>
              {n.label}
            </Link>
          ))}
        </nav>
        <Button variant="outline" size="sm" onClick={() => demo.logout()}>Çıxış</Button>
      </aside>
      <div className="min-w-0">{children}</div>
    </Container>
  );
}
