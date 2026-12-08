"use client";

import dynamic from "next/dynamic";
import type { Branch } from "@/types";

const BranchMap = dynamic(() => import("./BranchMap"), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-[var(--radius-card)] bg-charcoal" aria-hidden />,
});

export function BranchMapLoader({ branches }: { branches: Branch[] }) {
  return <BranchMap branches={branches} />;
}
