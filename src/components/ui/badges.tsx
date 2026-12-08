import { Star } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";

export function Badge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-line bg-graphite px-3 py-1 text-xs font-medium text-muted",
        className,
      )}
      {...props}
    />
  );
}

export function DemoBadge({ className }: { className?: string }) {
  return (
    <Badge className={cn("border-gold/40 bg-gold/10 text-gold", className)} title={t.common.demoNote}>
      {t.common.demo}
    </Badge>
  );
}

export function Rating({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={16}
          className={i <= value ? "fill-gold text-gold" : "text-line"}
          aria-hidden
        />
      ))}
    </div>
  );
}
