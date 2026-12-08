import Image from "next/image";
import { cn } from "@/lib/utils";
import { ServiceArt, type Motif } from "@/components/ui/ServiceArt";

/**
 * Renders the real image when available, otherwise an on-brand placeholder.
 * Final photography is uploaded via the admin panel (Supabase Storage) in the backend phase.
 */
export function PlaceholderImage({
  src,
  alt,
  label,
  className,
  motif,
}: {
  src: string | null;
  alt: string;
  label?: string;
  className?: string;
  /** When set (services), a stylised illustration is drawn instead of the plain "G" monogram. */
  motif?: Motif;
}) {
  if (src) {
    return (
      <div className={cn("relative overflow-hidden", className)}>
        <Image src={src} alt={alt} fill className="object-cover" sizes="(min-width:1024px) 33vw, 100vw" />
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-graphite via-charcoal to-ink",
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 15%, rgba(200,169,81,0.28), transparent 45%), linear-gradient(115deg, transparent 40%, rgba(255,255,255,0.05) 50%, transparent 60%)",
        }}
      />
      {motif ? (
        <ServiceArt motif={motif} />
      ) : (
        <span aria-hidden className="relative font-display text-5xl text-gold/50">
          G
        </span>
      )}
      {label && (
        <span className="absolute bottom-3 left-3 rounded bg-ink/70 px-2 py-1 text-[11px] uppercase tracking-wider text-muted">
          {label}
        </span>
      )}
    </div>
  );
}
