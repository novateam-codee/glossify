import type { Metadata } from "next";
import { GalleryGrid } from "@/components/site/GalleryGrid";
import { Container, PageHeader } from "@/components/ui/layout";
import { getGallery } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Qalereya" };

export default async function GalleryPage() {
  const { items, categories } = await getGallery();
  return (
    <>
      <PageHeader
        eyebrow="Dəyişiklik nəticələri"
        title="Əvvəl və sonra qalereyası"
        text="Glossify studiyalarında həyata keçirilmiş işlərin əvvəl və sonra müqayisəsi. Sürüşdürərək fərqi görün."
      />
      <Container className="py-14 sm:py-20">
        <GalleryGrid items={items} categories={categories} />
      </Container>
    </>
  );
}
