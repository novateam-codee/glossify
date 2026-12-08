"use client";

import { ArrowLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Container } from "@/components/ui/layout";

/**
 * «Geri» bar shown on every inner page (not the homepage).
 * Goes to the previous page of this site; if the visitor arrived directly, goes to the homepage.
 */
export function BackBar() {
  const pathname = usePathname();
  const router = useRouter();
  if (pathname === "/") return null;

  const goBack = () => {
    const sameSite = document.referrer && new URL(document.referrer).origin === window.location.origin;
    if (sameSite && window.history.length > 1) router.back();
    else router.push("/");
  };

  return (
    <div className="border-b border-line bg-ink">
      <Container className="flex h-12 items-center">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-1.5 text-sm text-fg/90 transition-colors hover:border-gold hover:text-gold"
        >
          <ArrowLeft size={16} aria-hidden /> Geri
        </button>
      </Container>
    </div>
  );
}
