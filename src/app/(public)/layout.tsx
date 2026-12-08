import { Suspense } from "react";
import { BackBar } from "@/components/site/BackBar";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { siteConfig } from "@/config/site";
import { t } from "@/lib/i18n";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {siteConfig.isDemoData && (
        <div className="bg-gold px-4 py-2 text-center text-xs font-medium text-ink">{t.footer.demoBanner}</div>
      )}
      <Suspense fallback={<div className="h-16 border-b border-line bg-ink sm:h-20" />}>
        <Header />
      </Suspense>
      <Suspense fallback={null}>
        <BackBar />
      </Suspense>
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
