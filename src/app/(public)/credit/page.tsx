import type { Metadata } from "next";
import { CreditCalculator } from "@/components/credit/CreditCalculator";
import { Container, PageHeader } from "@/components/ui/layout";
import { getServices } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Hissə-hissə ödəniş" };

export default async function CreditPage() {
  const services = await getServices({ kind: "detailing" });
  return (
    <>
      <PageHeader
        eyebrow="Detailing"
        title="Hissə-hissə ödəniş"
        text="3, 6 və ya 12 aylıq ödəniş planını hesablayın və müraciət göndərin."
      />
      <Container className="py-14 sm:py-20">
        <CreditCalculator services={services} />
      </Container>
    </>
  );
}
