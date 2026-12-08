import type { Metadata } from "next";
import { Catalog } from "@/components/site/Catalog";
import { DemoBadge } from "@/components/ui/badges";
import { Container, PageHeader } from "@/components/ui/layout";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Avtomobil yuma" };

export default function CarWashPage() {
  return (
    <>
      <PageHeader
        eyebrow={t.common.carWash}
        title="Avtomobil yuma xidmətləri"
        text="Rezervasiya tələb olunmur: filialda canlı növbə ilə işləyirik. Ödəniş filialda aparılır."
      />
      <Container className="pt-8">
        <DemoBadge />
      </Container>
      <Catalog kind="car_wash" />
    </>
  );
}
