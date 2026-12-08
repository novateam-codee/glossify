import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Glossify idarəetmə", robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-ink px-4">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-charcoal p-6">
        <p className="font-semibold tracking-widest text-gold">GLOSSIFY</p>
        <h1 className="mb-6 mt-1 text-xl text-fg">İdarəetmə paneli</h1>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
