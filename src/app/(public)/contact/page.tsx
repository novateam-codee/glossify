import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/site/forms";
import { BranchCard } from "@/components/site/cards";
import { Container, PageHeader } from "@/components/ui/layout";
import { getBranches } from "@/lib/data/catalog";
import { getSiteSettings, telHref, waHref } from "@/lib/data/settings";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Əlaqə" };

export default async function ContactPage() {
  const branches = await getBranches();
  const s = await getSiteSettings();
  return (
    <>
      <PageHeader title={t.nav.contact} text="Sualınız var? Bizə yazın və ya zəng edin." />
      <Container className="grid gap-12 py-14 sm:py-20 lg:grid-cols-2">
        <div className="space-y-6">
          <ul className="space-y-4">
            <li className="flex items-center gap-3">
              <Phone className="text-gold" size={20} aria-hidden />
              <a href={telHref(s.phone)} className="hover:text-gold">{s.phone}</a>
            </li>
            <li className="flex items-center gap-3">
              <MessageCircle className="text-[#25D366]" size={20} aria-hidden />
              <a href={waHref(s)} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                WhatsApp ilə yazın
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="text-gold" size={20} aria-hidden />
              <a href={`mailto:${s.email}`} className="hover:text-gold">{s.email}</a>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="text-gold" size={20} aria-hidden /> {s.address}
            </li>
            <li className="flex items-center gap-3">
              <Clock className="text-gold" size={20} aria-hidden /> {s.work_hours}
            </li>
          </ul>
          <div className="grid gap-4">
            {branches.map((b) => (
              <BranchCard key={b.id} branch={b} />
            ))}
          </div>
        </div>
        <section className="h-fit rounded-[var(--radius-card)] border border-line bg-charcoal p-6 sm:p-8">
          <h2 className="mb-5 font-display text-2xl">Mesaj göndərin</h2>
          <ContactForm />
        </section>
      </Container>
    </>
  );
}
