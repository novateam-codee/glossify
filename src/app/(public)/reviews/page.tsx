import type { Metadata } from "next";
import { ReviewCard } from "@/components/site/cards";
import { ReviewForm } from "@/components/site/forms";
import { Container, PageHeader } from "@/components/ui/layout";
import { getReviews } from "@/lib/data/catalog";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Rəylər" };

export default async function ReviewsPage() {
  const reviews = await getReviews();
  return (
    <>
      <PageHeader title={t.nav.reviews} text="Müştərilərimizin təcrübəsi. Aşağıdakı rəylər nümunədir." />
      <Container className="grid gap-12 py-14 sm:py-20 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid gap-6 sm:grid-cols-2">
          {reviews.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>
        <section className="h-fit rounded-[var(--radius-card)] border border-line bg-charcoal p-6 sm:p-8">
          <h2 className="mb-5 font-display text-2xl">Rəy yazın</h2>
          <ReviewForm />
        </section>
      </Container>
    </>
  );
}
