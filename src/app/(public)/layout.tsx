import { Suspense } from "react";
import { BackBar } from "@/components/site/BackBar";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { getSiteSettings, telHref, waHref } from "@/lib/data/settings";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const s = await getSiteSettings();
  const banner = s.banner_enabled === "true" && s.banner_text.trim() !== "";
  const bannerClass = "block bg-gold px-4 py-2 text-center text-xs font-medium text-ink";
  return (
    <>
      {banner &&
        (s.banner_link ? (
          <a href={s.banner_link} className={`${bannerClass} hover:underline`}>{s.banner_text}</a>
        ) : (
          <div className={bannerClass}>{s.banner_text}</div>
        ))}
      <Suspense fallback={<div className="h-16 border-b border-line bg-ink sm:h-20" />}>
        <Header phone={s.phone} phoneHref={telHref(s.phone)} />
      </Suspense>
      <Suspense fallback={null}>
        <BackBar />
      </Suspense>
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <a
        href={waHref(s)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp ilə yazın"
        className="fixed bottom-5 right-5 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/40 transition-transform hover:scale-105"
      >
        <svg viewBox="0 0 32 32" width="28" height="28" fill="currentColor" aria-hidden>
          <path d="M16.04 3C9.4 3 4 8.4 4 15.04c0 2.12.55 4.18 1.6 6L4 29l8.14-1.56a12 12 0 0 0 3.9.65C22.68 28.1 28 22.7 28 16.06 28 9.4 22.68 3 16.04 3Zm0 22.1c-1.2 0-2.37-.3-3.4-.9l-.24-.15-4.83.93.95-4.7-.16-.25a9.9 9.9 0 0 1-1.52-5.27c0-5.47 4.46-9.93 9.95-9.93 5.5 0 9.96 4.46 9.96 9.93 0 5.5-4.46 10.34-9.9 10.34Zm5.45-7.4c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.95 1.17-.18.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.18-.3 0-.46.13-.6.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.68-1.64-.93-2.25-.24-.58-.5-.5-.68-.5h-.58c-.2 0-.53.08-.8.38-.28.3-1.05 1.03-1.05 2.5s1.08 2.9 1.23 3.1c.15.2 2.1 3.2 5.1 4.5.72.3 1.28.5 1.7.63.72.23 1.37.2 1.88.12.58-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.18-1.42-.08-.13-.28-.2-.58-.35Z" />
        </svg>
      </a>
    </>
  );
}
