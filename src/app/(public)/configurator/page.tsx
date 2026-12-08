import type { Metadata } from "next";
import { Suspense } from "react";
import { Configurator } from "@/components/configurator/Configurator";
import { Container, PageHeader } from "@/components/ui/layout";
import { getModifications, getVehicleBrands, getVehicleModels } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "3D konfiqurator" };

export default async function ConfiguratorPage() {
  const [brands, models, catalog] = await Promise.all([getVehicleBrands(), getVehicleModels(), getModifications()]);
  return (
    <>
      <PageHeader
        eyebrow="3D"
        title="Avtomobilinizi fərdiləşdirin"
        text="Markanı, modeli və ili seçin. Hər dəyişiklik 3D modeldə dərhal görünür, qiymət avtomatik hesablanır."
      />
      <Container className="py-10 sm:py-14">
        <Suspense fallback={<div className="h-[520px] animate-pulse rounded-[var(--radius-card)] bg-charcoal" aria-busy />}>
          <Configurator brands={brands} models={models} catalog={catalog} />
        </Suspense>
      </Container>
    </>
  );
}
