import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container, PageHeader } from "@/components/ui/layout";
import { getCategories } from "@/lib/data/catalog";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Xidmətlər" };

export default async function ServicesPage() {
  const [wash, detailing] = await Promise.all([getCategories("car_wash"), getCategories("detailing")]);
  const groups = [
    { href: "/services/car-wash", title: t.common.carWash, text: "Canlı növbə. Ödəniş filialda.", cats: wash },
    { href: "/services/detailing", title: t.common.detailing, text: "Əvvəlcədən rezervasiya.", cats: detailing },
  ];
  return (
    <>
      <PageHeader title={t.nav.services} text="İki əsas istiqamət: avtomobil yuma və detailing." />
      <Container className="grid gap-8 py-14 sm:py-20 md:grid-cols-2">
        {groups.map((g) => (
          <Link
            key={g.href}
            href={g.href}
            className="group rounded-[var(--radius-card)] border border-line bg-charcoal p-8 transition-colors hover:border-gold/60"
          >
            <h2 className="font-display text-3xl group-hover:text-gold">{g.title}</h2>
            <p className="mt-2 text-muted">{g.text}</p>
            <ul className="mt-6 space-y-2 text-sm">
              {g.cats.map((c) => (
                <li key={c.id} className="flex items-center gap-2 text-fg/85">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden /> {c.name}
                </li>
              ))}
            </ul>
            <span className="mt-8 inline-flex items-center gap-2 text-sm text-gold">
              {t.common.viewAll} <ArrowRight size={16} aria-hidden />
            </span>
          </Link>
        ))}
      </Container>
    </>
  );
}
