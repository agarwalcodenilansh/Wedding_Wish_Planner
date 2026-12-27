"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import {
  CARD_FILTERS,
  filterCardTemplates,
  resolveCardTemplate,
  type CardEventTag,
} from "@/lib/card-templates";
import { InvitationCardPreview } from "@/components/InvitationCardPreview";

/**
 * Public template gallery for /wedding-cards. Sample names are shown on
 * every design — previewing needs no signup, no payment, nothing.
 */
export function CardGalleryClient({ demoSlug }: { demoSlug: string }) {
  const [filter, setFilter] = useState<CardEventTag | "all-templates">("all-templates");
  const [selectedId, setSelectedId] = useState("shaadi-pheras");
  const templates = useMemo(
    () => filterCardTemplates(filter).filter((t) => t.artwork),
    [filter]
  );
  const selected = resolveCardTemplate(selectedId);

  return (
    <div>
      <div
        className="flex flex-wrap justify-center gap-2"
        role="group"
        aria-label="Filter by function"
      >
        {CARD_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
            className={`min-h-[44px] rounded-full border px-5 text-xs font-semibold uppercase tracking-[0.14em] transition ${
              filter === f.id
                ? "border-[#C9A227] bg-[#5C0A1E] text-[#F6E7C1]"
                : "border-[#FAF7F0]/25 text-[#EEE7DA]/75 hover:border-[#C9A227]/70 hover:text-[#FAF7F0]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[380px_1fr]">
        {/* Big live preview of the tapped design */}
        <div className="mx-auto w-full max-w-[380px] lg:sticky lg:top-8">
          <div className="overflow-hidden rounded-[28px] border border-[#C9A227]/60 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.75)]">
            <InvitationCardPreview
              template={selected}
              partner1Name="Aarav"
              partner2Name="Diya"
              dateLabel="14 February 2027"
              venueLabel="Shree Vatika Lawns, Jaipur"
            />
          </div>
          <h3 className="font-editorial mt-5 text-center text-3xl text-[#FAF7F0]">
            {selected.name}
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-center text-sm leading-relaxed text-[#EEE7DA]/75">
            {selected.description}
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href={`/w/${demoSlug}`}
              className="btn-invite inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-7 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Live demo dekho
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/couple/login"
              className="btn-ivory-ghost min-h-[52px] px-7 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Apna card banao
            </Link>
          </div>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-[#EEE7DA]/60">
            <Check className="h-3.5 w-3.5 text-[#C9A227]" />
            Preview bilkul free — signup bhi nahi chahiye
          </p>
        </div>

        {/* Design grid */}
        <div className="grid grid-cols-2 gap-4 sm:gap-5 xl:grid-cols-3">
          {templates.map((t) => {
            const active = t.id === selected.id;
            return (
              <div
                key={t.id}
                className={`overflow-hidden rounded-[22px] border bg-[#1E1B18] transition ${
                  active
                    ? "border-[#C9A227] ring-2 ring-[#C9A227]/70"
                    : "border-[#FAF7F0]/15 hover:border-[#C9A227]/50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(t.id)}
                  aria-pressed={active}
                  className="block w-full text-left"
                >
                  <InvitationCardPreview
                    template={t}
                    partner1Name="Aarav"
                    partner2Name="Diya"
                    dateLabel="14/02/2027"
                  />
                </button>
                <div className="px-4 py-3.5">
                  <p className="text-sm font-semibold text-[#FAF7F0]">{t.name}</p>
                  <p className="text-xs text-[#EEE7DA]/55">{t.tagline}</p>
                  <Link
                    href={`/w/${demoSlug}`}
                    className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#F6E7C1] underline decoration-[#C9A227]/60 underline-offset-4 hover:text-[#FFF9EE]"
                  >
                    Live demo dekho
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
