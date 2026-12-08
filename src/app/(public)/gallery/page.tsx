import type { Metadata } from "next";
import { GalleryGrid } from "@/components/site/GalleryGrid";
import { Container, PageHeader } from "@/components/ui/layout";
import { getGallery } from "@/lib/data/catalog";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Qalereya" };

export default async function GalleryPage() {
  const { items, categories } = await getGallery();
  return (
    <>
      <PageHeader title={t.nav.gallery} text="Əvvəl və sonra müqayisələri. Real şəkillər idarəetmə panelindən yüklənəcək." />
      <Container className="py-14 sm:py-20">
        <GalleryGrid items={items} categories={categories} />
      </Container>
    </>
  );
}
