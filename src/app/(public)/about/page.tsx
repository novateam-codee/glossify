import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui/layout";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Haqqımızda" };

const values = [
  { title: "Keyfiyyət", text: "Hər avtomobilə eyni diqqət və peşəkar material standartı." },
  { title: "Şəffaflıq", text: "Qiymət və müddət əvvəlcədən göstərilir, gizli xərc yoxdur." },
  { title: "Əlçatanlıq", text: "Üç filial, gecə-gündüz 24/7 açıq." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader title="Glossify haqqında" eyebrow={t.nav.about} />
      <Container className="max-w-4xl space-y-12 py-14 sm:py-20">
        <p className="text-lg text-fg/90">
          Glossify Sumqayıtda premium avtomobil yuma və detailing xidməti göstərmək üçün yaradılır. Məqsədimiz müasir texnologiya, şəffaf proses və diqqətli xidməti bir araya gətirməkdir.
        </p>
        <p className="rounded-lg border border-gold/40 bg-gold/10 p-4 text-sm text-gold">
          Bu mətn yer tutucudur. Şirkətin real tarixçəsi və komanda məlumatı təqdim edildikdən sonra yenilənəcək.
        </p>
        <div className="grid gap-6 sm:grid-cols-3">
          {values.map((v) => (
            <div key={v.title} className="rounded-[var(--radius-card)] border border-line bg-charcoal p-6">
              <h2 className="font-display text-xl text-gold">{v.title}</h2>
              <p className="mt-2 text-sm text-muted">{v.text}</p>
            </div>
          ))}
        </div>
      </Container>
    </>
  );
}
