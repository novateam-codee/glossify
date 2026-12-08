import { LinkButton } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-32 text-center">
      <p className="font-display text-7xl text-gold">404</p>
      <h1 className="mt-4 font-display text-3xl">{t.common.notFound}</h1>
      <LinkButton href="/" className="mt-8">
        {t.common.backHome}
      </LinkButton>
    </main>
  );
}
