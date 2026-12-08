import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8", className)} {...props} />;
}

export function Section({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("py-16 sm:py-24", className)} {...props} />;
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
  action,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  align?: "left" | "center";
  action?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-4 sm:mb-14 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "items-center text-center sm:flex-col sm:items-center",
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold">{eyebrow}</p>
        )}
        <h2 className="font-display text-3xl leading-tight sm:text-4xl">{title}</h2>
        {text && <p className="mt-4 text-muted">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ title, text, eyebrow }: { title: string; text?: string; eyebrow?: string }) {
  return (
    <div className="border-b border-line bg-charcoal">
      <Container className="py-14 sm:py-20">
        {eyebrow && (
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold">{eyebrow}</p>
        )}
        <h1 className="font-display text-4xl sm:text-5xl">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-muted">{text}</p>}
      </Container>
    </div>
  );
}
