import type { Metadata } from "next";
import { BranchMapLoader } from "@/components/site/BranchMapLoader";
import { BranchCard } from "@/components/site/cards";
import { Container, PageHeader } from "@/components/ui/layout";
import { getBranches } from "@/lib/data/catalog";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Filiallar" };

export default async function BranchesPage() {
  const branches = await getBranches();
  return (
    <>
      <PageHeader
        title={t.nav.branches}
        text="Sumqayıtda üç filial, hamısı 24/7 açıqdır. Hər filialda 3 yuma yeri və 1 detailing postu var."
      />
      <Container className="space-y-10 py-14 sm:py-20">
        <p className="rounded-lg border border-gold/40 bg-gold/10 p-4 text-sm text-gold">
          Ünvanlar hələ təsdiqlənməyib. Xəritədəki nöqtələr və ünvanlar yer tutucudur (placeholder) və idarəetmə panelindən dəyişdiriləcək.
        </p>
        <BranchMapLoader branches={branches} />
        <div className="grid gap-6 md:grid-cols-3">
          {branches.map((b) => (
            <BranchCard key={b.id} branch={b} />
          ))}
        </div>
      </Container>
    </>
  );
}
