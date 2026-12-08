import { getCategories, getServices } from "@/lib/data/catalog";
import type { ServiceKind } from "@/types";
import { Container } from "@/components/ui/layout";
import { ServiceCard } from "./cards";

/** Lists services of one kind grouped by category and subcategory. */
export async function Catalog({ kind }: { kind: ServiceKind }) {
  const [categories, services] = await Promise.all([getCategories(kind), getServices({ kind })]);

  return (
    <Container className="space-y-16 py-14 sm:py-20">
      {categories.map((cat) => {
        const items = services.filter((s) => s.categoryId === cat.id);
        if (items.length === 0) return null;
        return (
          <section key={cat.id} aria-labelledby={`cat-${cat.id}`}>
            <div className="mb-6">
              <h2 id={`cat-${cat.id}`} className="font-display text-3xl">
                {cat.name}
              </h2>
              <p className="mt-2 text-muted">{cat.description}</p>
              <p className="mt-2 text-xs uppercase tracking-wider text-gold">
                {cat.subcategories.map((s) => s.name).join(" · ")}
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((s) => (
                <ServiceCard key={s.id} service={s} />
              ))}
            </div>
          </section>
        );
      })}
    </Container>
  );
}
