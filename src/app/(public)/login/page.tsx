import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/account/LoginForm";
import { Container, PageHeader } from "@/components/ui/layout";

export const metadata: Metadata = { title: "Daxil ol" };

export default function LoginPage() {
  return (
    <>
      <PageHeader title="Daxil ol" text="Telefon nömrəniz və SMS kodu ilə qeydiyyatdan keçin və ya daxil olun." />
      <Container className="max-w-md py-14 sm:py-20">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-[var(--radius-card)] bg-charcoal" />}>
          <LoginForm />
        </Suspense>
      </Container>
    </>
  );
}
