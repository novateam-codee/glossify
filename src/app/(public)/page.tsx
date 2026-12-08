import { ArrowRight, Clock, Eye, ShieldCheck, Timer } from "lucide-react";
import Link from "next/link";
import { BeforeAfter } from "@/components/site/BeforeAfter";
import { BranchCard, ReviewCard, ServiceCard } from "@/components/site/cards";
import { FaqList } from "@/components/site/FaqList";
import { LinkButton } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/layout";
import { HomePreview } from "@/components/configurator/HomePreview";
import { getBranches, getFaqs, getGallery, getModifications, getReviews, getServices, getVehicleModels } from "@/lib/data/catalog";
import { t } from "@/lib/i18n";

const whyIcons = [Eye, Timer, ShieldCheck, Clock];

export default async function HomePage() {
  const [popular, branches, reviews, faqs, gallery, catalog, vehicleModels] = await Promise.all([
    getServices({ popularOnly: true }),
    getBranches(),
    getReviews(3),
    getFaqs(),
    getGallery(),
    getModifications(),
    getVehicleModels(),
  ]);
  const previewModel = vehicleModels.find((m) => m.id === "bmw-3") ?? vehicleModels[0];
  const h = t.home;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 75% 20%, rgba(200,169,81,0.18), transparent 55%), radial-gradient(ellipse at 10% 90%, rgba(255,255,255,0.05), transparent 50%)",
          }}
        />
        <Container className="relative grid min-h-[70vh] items-center gap-12 py-20 sm:py-28 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="animate-fade-up">
            <p className="mb-6 inline-flex items-center gap-2 rounded-md border border-line bg-charcoal/80 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden /> {h.heroEyebrow}
            </p>
            <h1 className="font-display text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">{h.heroTitle}</h1>
            <p className="mt-6 max-w-xl text-lg text-muted">{h.heroText}</p>
            <div className="mt-9 flex flex-wrap gap-4">
              <LinkButton href="/services" size="lg" className="rounded-md">
                {h.ctaServices} <ArrowRight size={18} aria-hidden />
              </LinkButton>
              <LinkButton href="/configurator" variant="outline" size="lg" className="rounded-md border-line bg-charcoal">
                Avtomobilini fərdiləşdir
              </LinkButton>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-4 animate-fade-up [animation-delay:150ms]">
            {[
              ["3", h.statBranches],
              ["9", h.statBays],
              ["3", h.statDetailing],
              ["24/7", h.statHours],
            ].map(([n, l]) => (
              <div key={l} className="rounded-[var(--radius-card)] border border-line bg-charcoal/80 p-6 backdrop-blur">
                <dd className="font-display text-4xl text-gold">{n}</dd>
                <dt className="mt-1 text-sm text-muted">{l}</dt>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* 3D preview */}
      <Section className="border-b border-line">
        <Container>
          <HomePreview model={previewModel} catalog={catalog} />
        </Container>
      </Section>

      {/* Two categories */}
      <Section>
        <Container className="grid gap-6 md:grid-cols-2">
          {[
            { href: "/services/car-wash", title: t.common.carWash, text: "Canlı növbə ilə sürətli xidmət. Ödəniş filialda." },
            { href: "/services/detailing", title: t.common.detailing, text: "Əvvəlcədən rezervasiya, xidmətin real müddətinə uyğun post." },
          ].map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="group relative overflow-hidden rounded-[var(--radius-card)] border border-line bg-charcoal p-8 transition-colors hover:border-gold/60 sm:p-10"
            >
              <h2 className="font-display text-3xl group-hover:text-gold sm:text-4xl">{c.title}</h2>
              <p className="mt-3 max-w-sm text-muted">{c.text}</p>
              <span className="mt-8 inline-flex items-center gap-2 text-sm text-gold">
                {t.common.details} <ArrowRight size={16} aria-hidden className="transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </Container>
      </Section>

      {/* Why */}
      <Section className="border-y border-line bg-charcoal">
        <Container>
          <SectionHeading eyebrow="Glossify" title={h.whyTitle} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {h.whyItems.map((w, i) => {
              const Icon = whyIcons[i];
              return (
                <div key={w.title} className="rounded-[var(--radius-card)] border border-line bg-ink p-6">
                  <Icon className="text-gold" size={26} aria-hidden />
                  <h3 className="mt-5 font-display text-xl">{w.title}</h3>
                  <p className="mt-2 text-sm text-muted">{w.text}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* Popular */}
      <Section>
        <Container>
          <SectionHeading
            eyebrow={t.common.demo}
            title={h.popularTitle}
            action={
              <LinkButton href="/services" variant="outline" size="sm">
                {t.common.viewAll}
              </LinkButton>
            }
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {popular.slice(0, 4).map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </div>
        </Container>
      </Section>

      {/* Branches */}
      <Section className="border-y border-line bg-charcoal">
        <Container>
          <SectionHeading
            title={h.branchesTitle}
            action={
              <LinkButton href="/branches" variant="outline" size="sm">
                Xəritədə bax
              </LinkButton>
            }
          />
          <div className="grid gap-6 md:grid-cols-3">
            {branches.map((b) => (
              <BranchCard key={b.id} branch={b} />
            ))}
          </div>
        </Container>
      </Section>

      {/* Gallery */}
      <Section>
        <Container>
          <SectionHeading
            title={h.galleryTitle}
            action={
              <LinkButton href="/gallery" variant="outline" size="sm">
                {t.common.viewAll}
              </LinkButton>
            }
          />
          <div className="grid gap-6 md:grid-cols-2">
            {gallery.items.slice(0, 2).map((g) => (
              <BeforeAfter key={g.id} item={g} />
            ))}
          </div>
        </Container>
      </Section>

      {/* Reviews */}
      <Section className="border-y border-line bg-charcoal">
        <Container>
          <SectionHeading
            title={h.reviewsTitle}
            action={
              <LinkButton href="/reviews" variant="outline" size="sm">
                {t.common.viewAll}
              </LinkButton>
            }
          />
          <div className="grid gap-6 md:grid-cols-3">
            {reviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        </Container>
      </Section>

      {/* FAQ */}
      <Section>
        <Container className="max-w-3xl">
          <SectionHeading title={h.faqTitle} align="center" />
          <FaqList items={faqs.slice(0, 4)} />
        </Container>
      </Section>

      {/* CTA band */}
      <section className="border-t border-line bg-gradient-to-r from-graphite via-charcoal to-graphite">
        <Container className="flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl">{h.ctaBandTitle}</h2>
            <p className="mt-2 text-muted">{h.ctaBandText}</p>
          </div>
          <LinkButton href="/branches" size="lg">
            {h.ctaBranches}
          </LinkButton>
        </Container>
      </section>
    </>
  );
}
