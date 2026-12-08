import type { Metadata } from "next";
import { QueueBoard } from "@/components/queue/QueueBoard";
import { Container, PageHeader } from "@/components/ui/layout";
import { getBranches, getServices } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Canlı növbə" };

export default async function QueuePage() {
  const [branches, services] = await Promise.all([getBranches(), getServices({ kind: "car_wash" })]);
  return (
    <>
      <PageHeader
        eyebrow="Avtomobil yuma"
        title="Canlı növbə"
        text="Filialı seçin, boş yuma yerlərini görün və ya növbəyə qoşulun. Ödəniş filialda aparılır."
      />
      <Container className="py-14 sm:py-20">
        <QueueBoard branches={branches} services={services} />
      </Container>
    </>
  );
}
