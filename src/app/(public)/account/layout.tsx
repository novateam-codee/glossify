import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountShell } from "@/components/account/AccountShell";

export const metadata: Metadata = { title: "Hesabım", robots: { index: false } };

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="mx-auto h-64 max-w-7xl animate-pulse px-8 py-20" aria-busy />}>
      <AccountShell>{children}</AccountShell>
    </Suspense>
  );
}
