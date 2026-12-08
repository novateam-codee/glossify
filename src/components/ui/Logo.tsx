import Link from "next/link";
import { cn } from "@/lib/utils";

/** G monogram + wordmark. Placeholder mark until the final logo is delivered. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="Glossify — ana səhifə" className={cn("group inline-flex items-center gap-3", className)}>
      <span
        aria-hidden
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-gold/70 bg-ink font-display text-2xl leading-none text-gold transition-colors group-hover:bg-gold group-hover:text-ink"
      >
        G
      </span>
      <span className="font-display text-base font-medium tracking-[0.3em] text-fg">GLOSSIFY</span>
    </Link>
  );
}
