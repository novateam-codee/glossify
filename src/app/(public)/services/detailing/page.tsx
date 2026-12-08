import type { Metadata } from "next";
import { Catalog } from "@/components/site/Catalog";
import { DemoBadge } from "@/components/ui/badges";
import { Container, PageHeader } from "@/components/ui/layout";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Detailing" };

export default function DetailingPage() {
  return (
    <>
      <PageHeader
        eyebrow={t.common.detailing}
        title="Detailing xidmətləri"
        text="Əvvəlcədən rezervasiya ilə. Detailing postu xidmətin real müddəti boyu sizin üçün ayrılır."
      />
      <Container className="pt-8">
        <DemoBadge />
      </Container>
      <Catalog kind="detailing" />
    </>
  );
}
