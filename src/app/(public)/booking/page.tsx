import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { Container, PageHeader } from "@/components/ui/layout";
import { getBranches, getServiceBySlug, getServices } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Detailing rezervasiyası" };

async function BookingContent({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service: slug } = await searchParams;
  const [services, branches, preselected] = await Promise.all([
    getServices({ kind: "detailing" }),
    getBranches(),
    slug ? getServiceBySlug(slug) : Promise.resolve(null),
  ]);
  return (
    <BookingWizard
      services={services}
      branches={branches}
      initialServiceId={preselected?.kind === "detailing" ? preselected.id : undefined}
    />
  );
}

export default function BookingPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  return (
    <>
      <PageHeader
        eyebrow="Detailing"
        title="Rezervasiya"
        text="Xidməti, filialı və vaxtı seçin. Detailing postu xidmətin real müddəti boyu sizin üçün ayrılır."
      />
      <Container className="max-w-4xl py-14 sm:py-20">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-[var(--radius-card)] bg-charcoal" aria-busy />}>
          <BookingContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}
