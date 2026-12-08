"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Faq } from "@/types";

export function FaqList({ items }: { items: Faq[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-charcoal">
      {items.map((f) => {
        const isOpen = openId === f.id;
        return (
          <div key={f.id}>
            <h3>
              <button
                type="button"
                id={`faq-btn-${f.id}`}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${f.id}`}
                onClick={() => setOpenId(isOpen ? null : f.id)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-medium hover:text-gold"
              >
                {f.question}
                <Plus
                  size={20}
                  aria-hidden
                  className={cn("shrink-0 text-gold transition-transform", isOpen && "rotate-45")}
                />
              </button>
            </h3>
            <div
              id={`faq-panel-${f.id}`}
              role="region"
              aria-labelledby={`faq-btn-${f.id}`}
              hidden={!isOpen}
              className="px-6 pb-6 text-muted"
            >
              {f.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
