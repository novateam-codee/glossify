import { ArrowRight, CalendarClock, CheckCircle2, ChevronDown, Clock, Eye, ShieldCheck, Timer } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BranchMapLoader } from "@/components/site/BranchMapLoader";
import { ReviewCard, ServiceCard } from "@/components/site/cards";
import { FaqList } from "@/components/site/FaqList";
import { LinkButton } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/layout";
import { HomePreview } from "@/components/configurator/HomePreview";
import { getBranches, getCategories, getFaqs, getGallery, getModifications, getReviews, getServices, getVehicleModels } from "@/lib/data/catalog";
import { getSiteSettings } from "@/lib/data/settings";
import { t } from "@/lib/i18n";

const whyIcons = [Eye, Timer, ShieldCheck, Clock];
const steps = ["1. Xidmət", "2. Avtomobil", "3. Filial", "4. Tarix", "5. Vaxt"];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">{children}</p>;
}

export default async function HomePage() {
  const [popular, branches, reviews, faqs, catalog, vehicleModels, washCats, detailCats, gallery, site] = await Promise.all([
    getServices({ popularOnly: true }),
    getBranches(),
    getReviews(3),
    getFaqs(),
    getModifications(),
    getVehicleModels(),
    getCategories("car_wash"),
    getCategories("detailing"),
    getGallery(),
    getSiteSettings(),
  ]);
  const real = gallery.items.find((g) => !g.isDemo && g.beforeUrl && g.afterUrl);
  const baImages = real
    ? [
        { src: real.beforeUrl as string, label: "Əvvəl" },
        { src: real.afterUrl as string, label: "Sonra" },
      ]
    : [
        { src: "/stitch/before.jpg", label: "Əvvəl" },
        { src: "/stitch/after.jpg", label: "Sonra" },
      ];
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
          {/* Hero car photo, right side */}
          <div
            className="absolute inset-y-0 right-0 w-full lg:w-[70%] lg:[mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.25)_18%,rgba(0,0,0,0.7)_38%,#000_62%)] lg:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.25)_18%,rgba(0,0,0,0.7)_38%,#000_62%)]"
          >
            <Image
              src={site.hero_image_url}
              alt=""
              fill
              priority
              sizes="(min-width:1024px) 64vw, 100vw"
              className="object-cover object-[72%_center]"
            />
            <div className="absolute inset-0 bg-ink/70 lg:bg-transparent" />
            <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-transparent to-transparent" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
        </div>
        <Container className="relative flex min-h-[calc(100vh-5rem)] flex-col justify-center py-24">
          <div className="animate-fade-up max-w-2xl">
            <p className="mb-6 inline-flex items-center gap-2 rounded-md border border-line bg-charcoal/80 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden /> {site.hero_eyebrow}
            </p>
            <h1 className="font-display text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">{site.hero_title}</h1>
            <p className="mt-6 max-w-xl text-lg text-muted">{site.hero_text}</p>
            <div className="mt-9 flex flex-wrap gap-4">
              <LinkButton href="/services" size="lg">
                {site.hero_cta_primary} <ArrowRight size={18} aria-hidden />
              </LinkButton>
              <LinkButton href="/configurator" variant="outline" size="lg" className="border-line bg-charcoal">
                {site.hero_cta_secondary}
              </LinkButton>
            </div>
          </div>
          <a href="#categories" className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 text-[11px] uppercase tracking-[0.3em] text-muted hover:text-gold">
            Aşağı
            <ChevronDown size={16} aria-hidden />
          </a>
        </Container>
      </section>

      {/* Signature service categories */}
      <Section>
        <Container>
          <div id="categories" className="mb-10 grid scroll-mt-24 items-end gap-6 md:grid-cols-2">
            <div>
              <Eyebrow>Seçilmiş avtomobil baxımı</Eyebrow>
              <h2 className="font-display text-4xl sm:text-5xl">Əsas xidmət kateqoriyaları</h2>
            </div>
            <p className="text-muted md:text-right">
              Dəqiq təmassız köpük yuma xidmətlərindən çoxmərhələli boya bərpasına və keramik qoruyucu örtüyə qədər.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { href: "/services/car-wash", title: t.common.carWash, badge: "Gündəlik baxım", img: "/stitch/wash.jpg", cats: washCats, foot: "24/7 yuma postları", cta: "Yumaya bax", primary: false },
              { href: "/services/detailing", title: t.common.detailing, badge: "Studiya işi", img: "/stitch/detailing.jpg", cats: detailCats, foot: "Əvvəlcədən rezervasiya", cta: "Detailinqə bax", primary: true },
            ].map((c) => (
              <article key={c.href} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-charcoal">
                <div className="relative h-52">
                  <Image src={c.img} alt={c.title} fill className="object-cover" sizes="(min-width:768px) 50vw, 100vw" />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 rounded-md bg-ink/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-fg">
                    {c.badge}
                  </span>
                </div>
                <div className="p-8">
                  <h3 className="font-display text-xl uppercase tracking-wide">{c.title}</h3>
                  <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    {c.cats.slice(0, 6).map((x) => (
                      <li key={x.id} className="flex items-center gap-2 text-fg/90">
                        <CheckCircle2 size={16} className="shrink-0 text-gold" aria-hidden /> {x.name}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-7 flex items-center justify-between border-t border-line pt-5">
                    <span className="text-sm text-muted">{c.foot}</span>
                    <LinkButton href={c.href} size="sm" variant={c.primary ? "primary" : "outline"}>
                      {c.cta} <ArrowRight size={15} aria-hidden />
                    </LinkButton>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      {/* 3D studio preview */}
      <Section className="border-y border-line bg-charcoal">
        <Container>
          <HomePreview model={previewModel} catalog={catalog} />
        </Container>
      </Section>

      {/* Live queue teaser */}
      <Section>
        <Container>
          <SectionHeading
            eyebrow="Avtomobil yuma"
            title="Canlı yuma növbəsi"
            action={
              <LinkButton href="/queue" variant="outline" size="sm">
                Canlı növbəyə bax
              </LinkButton>
            }
          />
          <div className="grid gap-6 md:grid-cols-3">
            {branches.map((b) => (
              <Link
                key={b.id}
                href="/queue"
                className="group rounded-[var(--radius-card)] border border-line bg-charcoal p-6 transition-colors hover:border-gold/60"
              >
                <h3 className="font-display text-xl group-hover:text-gold">{b.name}</h3>
                <p className="mt-1 text-sm text-muted">{b.address}</p>
                <div className="mt-5 flex gap-1.5" aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-1.5 flex-1 rounded-full bg-gold/70" />
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-sm">
                  <span className="text-muted">3 yuma postu · 24/7</span>
                  <span className="inline-flex items-center gap-1 text-fg">
                    Növbəyə bax <ArrowRight size={14} aria-hidden />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* Reserve detailing */}
      <Section className="pt-0">
        <Container>
          <div className="grid gap-8 rounded-[var(--radius-card)] border border-line bg-charcoal p-8 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <Eyebrow>Fərdi studiya rezervasiyası</Eyebrow>
              <h2 className="font-display text-3xl sm:text-4xl">Detailing seansını beş sadə addımda rezerv edin</h2>
              <p className="mt-4 text-muted">
                Xidməti, avtomobil tipini, filialı, tarixi və vaxtı onlayn seçin. Qiymət və müddət əvvəlcədən göstərilir.
              </p>
              <ol className="mt-6 flex flex-wrap gap-2">
                {steps.map((s, i) => (
                  <li
                    key={s}
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${i === 0 ? "border-gold bg-gold text-ink" : "border-line bg-graphite text-fg/90"}`}
                  >
                    {s}
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-[var(--radius-card)] border border-line bg-ink p-6">
              <p className="mb-4 flex items-center gap-2 text-sm text-fg/90">
                <CalendarClock size={18} className="text-gold" aria-hidden /> Vaxtı seçin, post sizin üçün ayrılsın
              </p>
              <LinkButton href="/booking" size="lg" className="w-full">
                Detailing rezervasiyası <ArrowRight size={16} aria-hidden />
              </LinkButton>
            </div>
          </div>
        </Container>
      </Section>

      {/* Why */}
      <Section className="border-t border-line">
        <Container>
          <div className="mb-10 text-center">
            <Eyebrow>Glossify standartı</Eyebrow>
            <h2 className="font-display text-4xl sm:text-5xl">{h.whyTitle}</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {h.whyItems.map((w, i) => {
              const Icon = whyIcons[i];
              return (
                <div key={w.title} className="rounded-[var(--radius-card)] border border-line bg-charcoal p-6">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-graphite">
                    <Icon className="text-gold" size={20} aria-hidden />
                  </span>
                  <h3 className="mt-5 font-display text-lg">{w.title}</h3>
                  <p className="mt-2 text-sm text-muted">{w.text}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* Studios */}
      <Section className="border-y border-line bg-charcoal">
        <Container>
          <SectionHeading
            eyebrow="Sumqayıt filialları"
            title="Şəhər üzrə üç studiya"
            action={
              <LinkButton href="/branches" size="sm">
                Filiallara bax <ArrowRight size={15} aria-hidden />
              </LinkButton>
            }
          />
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <ul className="space-y-4">
              {branches.map((b) => (
                <li key={b.id} className="rounded-[var(--radius-card)] border border-line bg-ink p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-lg">{b.name}</h3>
                    <span className="rounded border border-gold/40 bg-gold/10 px-2 py-0.5 text-[11px] font-semibold text-gold">24/7</span>
                  </div>
                  <p className="mt-1.5 text-sm text-muted">{b.address}</p>
                </li>
              ))}
            </ul>
            <BranchMapLoader branches={branches} />
          </div>
        </Container>
      </Section>

      {/* Before / after */}
      <Section>
        <Container>
          <SectionHeading
            eyebrow="Dəyişiklik nəticələri"
            title="Əvvəl və sonra qalereyası"
            text="Yuyulmazdan əvvəlki vəziyyətlə yekun nəticəni müqayisə edin."
            action={
              <LinkButton href="/gallery" variant="outline" size="sm">
                Qalereyaya bax <ArrowRight size={15} aria-hidden />
              </LinkButton>
            }
          />
          <figure className="rounded-[var(--radius-card)] border border-line bg-charcoal p-4 sm:p-6">
            <div className="grid overflow-hidden rounded-lg sm:grid-cols-2">
              {baImages.map((x) => (
                <div key={x.src} className="relative aspect-[5/4]">
                  <Image src={x.src} alt={x.label} fill className="object-cover" sizes="(min-width:640px) 50vw, 100vw" />
                  <span className="absolute left-3 top-3 rounded bg-ink/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider">
                    {x.label}
                  </span>
                </div>
              ))}
            </div>
            <figcaption className="mt-4 text-center text-sm text-muted">
              {real ? real.title : "Nümunə şəkillər. Real nəticələr idarəetmə panelindən yüklənəcək."}
            </figcaption>
          </figure>
        </Container>
      </Section>

      {/* Popular */}
      <Section className="border-t border-line">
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

      {/* CTA */}
      <section className="border-t border-line bg-ink">
        <Container className="flex flex-col items-center py-24 text-center">
          <Eyebrow>Hazır olduğunuz vaxt</Eyebrow>
          <h2 className="max-w-2xl font-display text-4xl sm:text-5xl">Avtomobilinizə layiq olan qayğını verin.</h2>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Detailing rezervasiyası edin və ya Sumqayıtda yuma postlarının canlı vəziyyətinə baxın.
          </p>
          <LinkButton href="/booking" size="lg" className="mt-9">
            Xidmət rezerv et <ArrowRight size={18} aria-hidden />
          </LinkButton>
        </Container>
      </section>
    </>
  );
}
