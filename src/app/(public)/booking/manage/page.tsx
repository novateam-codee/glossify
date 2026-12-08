import type { Metadata } from "next";
import { Suspense } from "react";
import { ManageBooking } from "@/components/booking/ManageBooking";
import { Container, PageHeader } from "@/components/ui/layout";

export const metadata: Metadata = { title: "Rezervasiyaya bax və ləğv et" };

export default function ManageBookingPage() {
  return (
    <>
      <PageHeader eyebrow="Detailing" title="Rezervasiyam" text="Rezervasiya kodu və telefon nömrənizlə rezervasiyaya baxın və ya ləğv edin." />
      <Container className="max-w-3xl py-14 sm:py-20">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-[var(--radius-card)] bg-charcoal" aria-busy />}>
          <ManageBooking />
        </Suspense>
      </Container>
    </>
  );
}
