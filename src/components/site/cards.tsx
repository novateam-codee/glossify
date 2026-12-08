import { Clock, MapPin } from "lucide-react";
import Link from "next/link";
import { t } from "@/lib/i18n";
import { formatDuration, formatPrice, getMinDuration, getMinPrice } from "@/lib/pricing";
import type { Branch, Review, Service } from "@/types";
import { DemoBadge, Rating } from "@/components/ui/badges";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { motifFor } from "@/components/ui/ServiceArt";

export function ServiceCard({ service }: { service: Service }) {
  const price = getMinPrice(service);
  const duration = getMinDuration(service);
  return (
    <Link
      href={`/services/${service.slug}`}
      className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-charcoal transition-all duration-300 hover:-translate-y-1 hover:border-gold/60"
    >
      <PlaceholderImage
        src={service.imageUrl}
        alt={service.name}
        label={service.kind === "detailing" ? t.common.detailing : t.common.carWash}
        motif={motifFor(service.subcategoryId)}
        className="aspect-[16/10]"
      />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl group-hover:text-gold">{service.name}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted">{service.description}</p>
        <div className="mt-auto flex items-end justify-between pt-5">
          <div>
            <p className="text-xs text-muted">{t.common.from}</p>
            <p className="font-display text-2xl text-gold">{price !== null ? formatPrice(price) : "—"}</p>
          </div>
          {duration !== null && (
            <p className="flex items-center gap-1.5 text-sm text-muted">
              <Clock size={15} aria-hidden /> {formatDuration(duration)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

export function BranchCard({ branch }: { branch: Branch }) {
  return (
    <article className="rounded-[var(--radius-card)] border border-line bg-charcoal p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <h3 className="font-display text-xl">{branch.name}</h3>
        {branch.isPlaceholder && <DemoBadge />}
      </div>
      <p className="flex items-start gap-2 text-sm text-muted">
        <MapPin size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden /> {branch.address}
      </p>
      <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-lg bg-graphite p-3">
          <dt className="sr-only">{t.common.bays}</dt>
          <dd className="font-display text-2xl text-gold">{branch.carWashBays}</dd>
          <p className="text-xs text-muted">{t.common.bays}</p>
        </div>
        <div className="rounded-lg bg-graphite p-3">
          <dt className="sr-only">{t.common.detailingBay}</dt>
          <dd className="font-display text-2xl text-gold">{branch.detailingBays}</dd>
          <p className="text-xs text-muted">{t.common.detailingBay}</p>
        </div>
        <div className="rounded-lg bg-graphite p-3">
          <dt className="sr-only">{t.common.open24}</dt>
          <dd className="font-display text-2xl text-gold">24/7</dd>
          <p className="text-xs text-muted">{t.common.open24.replace("24/7 ", "")}</p>
        </div>
      </dl>
      <a href={`tel:${branch.phone.replace(/\s/g, "")}`} className="mt-5 inline-block text-sm text-fg/85 hover:text-gold">
        {branch.phone}
      </a>
    </article>
  );
}

export function ReviewCard({ review }: { review: Review }) {
  return (
    <figure className="flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-charcoal p-6">
      <Rating value={review.rating} />
      <blockquote className="mt-4 flex-1 text-fg/90">“{review.text}”</blockquote>
      <figcaption className="mt-5 border-t border-line pt-4 text-sm">
        <span className="font-medium">{review.authorName}</span>
        <span className="block text-muted">
          {review.serviceName} · {review.branchName}
        </span>
        {review.isDemo && <DemoBadge className="mt-3" />}
      </figcaption>
    </figure>
  );
}
