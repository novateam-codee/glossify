import type { Metadata } from "next";
import { FaqList } from "@/components/site/FaqList";
import { Container, PageHeader } from "@/components/ui/layout";
import { getFaqs } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Tez-tez verilən suallar" };

export default async function FaqPage() {
  const faqs = await getFaqs();
  return (
    <>
      <PageHeader title="Tez-tez verilən suallar" text="Xidmətlər, rezervasiya və ödəniş barədə cavablar." />
      <Container className="max-w-3xl py-14 sm:py-20">
        <FaqList items={faqs} />
      </Container>
    </>
  );
}
