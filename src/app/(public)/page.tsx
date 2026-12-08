import { ArrowRight, CheckCircle2, ChevronDown, Clock, Eye, ShieldCheck, Timer } from "lucide-react";
import Link from "next/link";
import { BeforeAfter } from "@/components/site/BeforeAfter";
import { BranchCard, ReviewCard, ServiceCard } from "@/components/site/cards";
import { FaqList } from "@/components/site/FaqList";
import { LinkButton } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/layout";
import { HomePreview } from "@/components/configurator/HomePreview";
import { getBranches, getCategories, getFaqs, getGallery, getModifications, getReviews, getServices, getVehicleModels } from "@/lib/data/catalog";
import { t } from "@/lib/i18n";

const whyIcons = [Eye, Timer, ShieldCheck, Clock];

export default async function HomePage() {
  const [popular, branches, reviews, faqs, gallery, catalog, vehicleModels, washCats, detailCats] = await Promise.all([
    getServices({ popularOnly: true }),
    getBranches(),
    getReviews(3),
    getFaqs(),
    getGallery(),
    getModifications(),
    getVehicleModels(),
    getCategories("car_wash"),
    getCategories("detailing"),
  ]);
  const previewModel = vehicleModels.find((m) => m.id === "bmw-3") ?? vehicleModels[0];
  const h = t.home;

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-ink">
        {/* Dark showroom backdrop (until the real garage photo is added): ceiling light strip + pillars */}
        <div aria-hidden className="absolute inset-0 -z-10">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(180deg, #131315 0%, #0a0a0b 60%), radial-gradient(ellipse at 70% 45%, rgba(200,169,81,0.10), transparent 55%)",
            }}
          />
          <div
            className="absolute -left-10 top-[18%] h-px w-[120%] origin-left -rotate-[8deg]"
            style={{ background: "linear-gradient(90deg, transparent, rgba(200,169,81,0.7) 35%, rgba(255,235,180,0.9) 50%, transparent)", boxShadow: "0 0 28px 6px rgba(200,169,81,0.25)" }}
          />
          <div className="absolute inset-y-0 right-[14%] w-24 bg-gradient-to-b from-white/[0.04] to-transparent" />
          <div className="absolute inset-y-0 right-[34%] w-14 bg-gradient-to-b from-white/[0.03] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
        </div>
        <Container className="relative flex min-h-[calc(100vh-5rem)] flex-col justify-center py-24">
          <div className="animate-fade-up max-w-2xl">
            <p className="mb-6 inline-flex items-center gap-2 rounded-md border border-line bg-charcoal/80 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden /> {h.heroEyebrow}
            </p>
            <h1 className="font-display text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">{h.heroTitle}</h1>
            <p className="mt-6 max-w-xl text-lg text-muted">{h.heroText}</p>
            <div className="mt-9 flex flex-wrap gap-4">
              <LinkButton href="/services" size="lg">
                {h.ctaServices} <ArrowRight size={18} aria-hidden />
              </LinkButton>
              <LinkButton href="/configurator" variant="outline" size="lg" className="border-line bg-charcoal">
                Avtomobilini fərdiləşdir
              </LinkButton>
            </div>
          </div>
          <a href="#stats" className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 text-[11px] uppercase tracking-[0.3em] text-muted hover:text-gold">
            Aşağı
            <ChevronDown size={16} aria-hidden />
          </a>
        </Container>
      </section>

      {/* Stats strip */}
      <section id="stats" className="border-y border-line bg-charcoal">
        <Container>
          <dl className="grid grid-cols-2 divide-x divide-line md:grid-cols-4">
            {[
              ["3", h.statBranches],
              ["9", h.statBays],
              ["3", h.statDetailing],
              ["24/7", h.statHours],
            ].map(([n, l]) => (
              <div key={l} className="px-4 py-7 text-center sm:px-8">
                <dd className="font-display text-3xl text-gold sm:text-4xl">{n}</dd>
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
        <Container>
          <div className="mb-10 grid items-end gap-6 md:grid-cols-2">
            <div>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">Seçilmiş avtomobil baxımı</p>
              <h2 className="font-display text-4xl sm:text-5xl">Əsas xidmət kateqoriyaları</h2>
            </div>
            <p className="text-muted md:text-right">
              Dəqiq təmassız köpük yuma xidmətlərindən çoxmərhələli boya bərpasına və keramik qoruyucu örtüyə qədər.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { href: "/services/car-wash", title: t.common.carWash, text: "Canlı növbə ilə sürətli xidmət. Ödəniş filialda.", cats: washCats },
              { href: "/services/detailing", title: t.common.detailing, text: "Əvvəlcədən rezervasiya, xidmətin real müddətinə uyğun post.", cats: detailCats },
            ].map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="group relative overflow-hidden rounded-[var(--radius-card)] border border-line bg-charcoal p-8 transition-colors hover:border-gold/60 sm:p-10"
              >
                <h3 className="font-display text-3xl group-hover:text-gold sm:text-4xl">{c.title}</h3>
                <p className="mt-3 max-w-sm text-muted">{c.text}</p>
                <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  {c.cats.slice(0, 6).map((x) => (
                    <li key={x.id} className="flex items-center gap-2 text-fg/90">
                      <CheckCircle2 size={16} className="shrink-0 text-gold" aria-hidden /> {x.name}
                    </li>
                  ))}
                </ul>
                <span className="mt-8 inline-flex items-center gap-2 text-sm text-gold">
                  {t.common.details} <ArrowRight size={16} aria-hidden className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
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
