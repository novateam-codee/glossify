import { Check } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoBadge } from "@/components/ui/badges";
import { LinkButton } from "@/components/ui/Button";
import { Container, PageHeader } from "@/components/ui/layout";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { motifFor } from "@/components/ui/ServiceArt";
import { getCategories, getServiceBySlug, getServices } from "@/lib/data/catalog";
import { t } from "@/lib/i18n";
import { formatDuration, formatPrice } from "@/lib/pricing";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = await getServiceBySlug(slug);
  return { title: s?.name ?? t.common.notFound, description: s?.description };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const categories = await getCategories(service.kind);
  const category = categories.find((c) => c.id === service.categoryId);
  const subcategory = category?.subcategories.find((s) => s.id === service.subcategoryId);
  const isDetailing = service.kind === "detailing";

  return (
    <>
      <PageHeader
        eyebrow={`${isDetailing ? t.common.detailing : t.common.carWash} · ${category?.name ?? ""}${subcategory ? " · " + subcategory.name : ""}`}
        title={service.name}
        text={service.description}
      />
      <Container className="grid gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-8">
          <PlaceholderImage src={service.imageUrl} alt={service.name} label={service.name} motif={motifFor(service.subcategoryId)}className="aspect-[16/10] rounded-[var(--radius-card)] border border-line" />
          <div>
            <h2 className="font-display text-2xl">Nələri əhatə edir</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {service.features.map((f) => (
                <li key={f} className="flex items-center gap-3 text-fg/90">
                  <Check size={18} className="text-gold" aria-hidden /> {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="h-fit rounded-[var(--radius-card)] border border-line bg-charcoal p-6 sm:p-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-2xl">Qiymət və müddət</h2>
            <DemoBadge />
          </div>
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Avtomobil növünə görə qiymət və müddət</caption>
            <thead className="text-muted">
              <tr>
                <th scope="col" className="pb-3 font-normal">{t.common.vehicle}</th>
                <th scope="col" className="pb-3 font-normal">{t.common.duration}</th>
                <th scope="col" className="pb-3 text-right font-normal">{t.common.price}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {service.vehicleCategories.map((v) => {
                const p = service.pricing[v];
                return (
                  <tr key={v}>
                    <th scope="row" className="py-3 font-medium">{t.vehicle[v]}</th>
                    <td className="py-3 text-muted">{p ? formatDuration(p.durationMin) : "—"}</td>
                    <td className="py-3 text-right font-display text-xl text-gold">{p ? formatPrice(p.price) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-6 text-sm text-muted">
            {isDetailing
              ? "Detailing əvvəlcədən rezervasiya və onlayn ödəniş tələb edir."
              : "Yuma canlı növbə ilə aparılır, ödəniş filialda edilir."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {isDetailing ? (
              <>
                <LinkButton href={`/booking?service=${service.slug}`}>Rezervasiya et</LinkButton>
                <LinkButton href="/credit" variant="outline">Hissə-hissə ödəniş</LinkButton>
              </>
            ) : (
              <LinkButton href="/queue">Növbəyə bax</LinkButton>
            )}
          </div>
        </aside>
      </Container>
    </>
  );
}
