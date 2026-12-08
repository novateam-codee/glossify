import { Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/site/forms";
import { BranchCard } from "@/components/site/cards";
import { Container, PageHeader } from "@/components/ui/layout";
import { siteConfig } from "@/config/site";
import { getBranches } from "@/lib/data/catalog";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Əlaqə" };

export default async function ContactPage() {
  const branches = await getBranches();
  const { contact } = siteConfig;
  return (
    <>
      <PageHeader title={t.nav.contact} text="Sualınız var? Bizə yazın və ya zəng edin." />
      <Container className="grid gap-12 py-14 sm:py-20 lg:grid-cols-2">
        <div className="space-y-6">
          <p className="rounded-lg border border-gold/40 bg-gold/10 p-4 text-sm text-gold">
            Əlaqə məlumatları yer tutucudur və idarəetmə panelindən real məlumatla əvəz olunacaq.
          </p>
          <ul className="space-y-4">
            <li className="flex items-center gap-3">
              <Phone className="text-gold" size={20} aria-hidden />
              <a href={contact.phoneHref} className="hover:text-gold">{contact.phone}</a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="text-gold" size={20} aria-hidden />
              <a href={`mailto:${contact.email}`} className="hover:text-gold">{contact.email}</a>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="text-gold" size={20} aria-hidden /> {siteConfig.city}, {siteConfig.country}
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
