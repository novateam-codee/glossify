import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Glossify idarəetmə", robots: { index: false, follow: false } };

const ROLE_LABEL: Record<string, string> = {
  super_admin: "Super Admin",
  branch_manager: "Filial meneceri",
  operator: "Operator",
};

async function Guard({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: staff } = await supabase
    .from("staff")
    .select("role, branch_id, full_name, is_active")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!staff || !staff.is_active) {
    await supabase.auth.signOut();
    redirect("/admin/login?e=noaccess");
  }
  const isSuper = staff.role === "super_admin";
  const nav = [
    { href: "/admin", label: "İcmal" },
    { href: "/admin/site", label: "Ana səhifə və əlaqə", superOnly: true },
    { href: "/admin/services", label: "Xidmətlər və qiymətlər", superOnly: true },
    { href: "/admin/branches", label: "Filiallar" },
    { href: "/admin/queue", label: "Canlı növbə" },
    { href: "/admin/bookings", label: "Rezervasiyalar" },
    { href: "/admin/gallery", label: "Qalereya (əvvəl/sonra)", superOnly: true },
    { href: "/admin/modifications", label: "3D modifikasiyalar", superOnly: true },
    { href: "/admin/inbox", label: "Müraciət və rəylər", superOnly: true },
    { href: "/admin/audit", label: "Audit jurnalı", superOnly: true },
  ].filter((n) => isSuper || !n.superOnly);

  return (
    <div className="min-h-dvh bg-ink text-fg md:flex">
      <aside className="border-b border-line bg-charcoal p-4 md:min-h-dvh md:w-60 md:border-b-0 md:border-r">
        <p className="font-semibold tracking-widest text-gold">GLOSSIFY</p>
        <p className="mb-4 text-xs text-muted">
          {ROLE_LABEL[staff.role]}
          {staff.branch_id ? ` · ${staff.branch_id}` : ""}
        </p>
        <nav className="flex gap-2 overflow-x-auto md:flex-col">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm text-fg hover:bg-graphite hover:text-gold">
              {n.label}
            </Link>
          ))}
        </nav>
        <form action={signOut} className="mt-4">
          <button className="text-sm text-muted hover:text-gold">Çıxış</button>
        </form>
      </aside>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}

export default function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="p-8 text-muted">Yüklənir…</div>}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}
