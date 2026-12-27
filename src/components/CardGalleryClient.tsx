"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import {
  CARD_FILTERS,
  CARD_TEMPLATE_STORAGE_KEY,
  CARD_STYLE_FILTERS,
  filterCardTemplates,
  filterCardTemplatesByStyle,
  resolveCardTemplate,
  type CardEventTag,
  type CardStyleTag,
} from "@/lib/card-templates";
import { InvitationCardPreview } from "@/components/InvitationCardPreview";

/**
 * Public template gallery for /wedding-cards. Sample names are shown on
 * every design — previewing needs no signup, no payment, nothing.
 */
export function CardGalleryClient({ demoSlug }: { demoSlug: string }) {
  const [filter, setFilter] = useState<CardEventTag | "all-templates">("all-templates");
  const [style, setStyle] = useState<CardStyleTag | "all-styles">("all-styles");
  const [selectedId, setSelectedId] = useState("minimal-bw-editorial");
  const templates = useMemo(
    () =>
      filterCardTemplatesByStyle(filterCardTemplates(filter), style).filter(
        (t) => t.artwork
      ),
    [filter, style]
  );
  const selected = resolveCardTemplate(selectedId);

  // Carry the chosen design into signup/setup: localStorage survives
  // the login detour, the query param covers same-tab navigation.
  const chooseTemplate = (id: string) => {
    setSelectedId(id);
    try {
      window.localStorage.setItem(CARD_TEMPLATE_STORAGE_KEY, id);
    } catch {
      // storage blocked: query param still carries it
    }
  };

  return (
    <div>
      <div
        className="flex flex-wrap justify-center gap-2"
        role="group"
        aria-label="Filter by style"
      >
        {CARD_STYLE_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setStyle(f.id)}
            aria-pressed={style === f.id}
            className={`min-h-[44px] rounded-full border px-5 text-xs font-semibold uppercase tracking-[0.14em] transition ${
              style === f.id
                ? "border-[#1A1714] bg-[#1A1714] text-[#FAF7F2]"
                : "border-[#1A1714]/25 text-[#5A5348] hover:border-[#C9A227] hover:text-[#1A1714]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div
        className="mt-3 flex flex-wrap justify-center gap-2"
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
                ? "border-[#C9A227] bg-[#5C0A1E] text-[#FAF7F2]"
                : "border-[#1A1714]/25 text-[#5A5348] hover:border-[#C9A227]/70 hover:text-[#1A1714]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[380px_1fr]">
        {/* Big live preview of the tapped design */}
        <div className="mx-auto w-full max-w-[380px] lg:sticky lg:top-8">
          <div className="overflow-hidden rounded-[28px] border border-[#C9A227]/60 shadow-[0_30px_70px_-24px_rgba(26,23,20,0.45)]">
            <InvitationCardPreview
              template={selected}
              partner1Name="Aarav"
              partner2Name="Diya"
              dateLabel="14 February 2027"
              venueLabel="Shree Vatika Lawns, Jaipur"
            />
          </div>
          <h3 className="font-editorial mt-5 text-center text-3xl text-[#1A1714]">
            {selected.name}
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-center text-sm leading-relaxed text-[#5A5348]">
            {selected.description}
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href={`/w/${demoSlug}`}
              className="btn-invite inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-7 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              See live demo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/couple/login?template=${selected.id}`}
              onClick={() => chooseTemplate(selected.id)}
              className="btn-ivory-ghost min-h-[52px] px-7 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Make your card
            </Link>
          </div>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-[#5A5348]">
            <Check className="h-3.5 w-3.5 text-[#8A6D1F]" />
            Preview is free — no signup needed
          </p>
        </div>

        {/* Design grid */}
        {templates.length === 0 && (
          <p className="rounded-[22px] border border-[#E3D9C8] bg-white px-6 py-10 text-center text-sm text-[#5A5348]">
            No design matches that combination yet — try another style or
            function.
          </p>
        )}
        <div className="grid grid-cols-2 gap-4 sm:gap-5 xl:grid-cols-3">
          {templates.map((t) => {
            const active = t.id === selected.id;
            return (
              <div
                key={t.id}
                className={`overflow-hidden rounded-[22px] border bg-white transition ${
                  active
                    ? "border-[#C9A227] ring-2 ring-[#C9A227]/70"
                    : "border-[#1A1714]/15 hover:border-[#C9A227]/50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => chooseTemplate(t.id)}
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
                  <p className="text-sm font-semibold text-[#1A1714]">{t.name}</p>
                  <p className="text-xs text-[#5A5348]">{t.tagline}</p>
                  <span className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1">
                    <Link
                      href={`/w/${demoSlug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#5C0A1E] underline decoration-[#C9A227]/60 underline-offset-4 hover:text-[#1A1714]"
                    >
                      See live demo
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/couple/login?template=${t.id}`}
                      onClick={() => chooseTemplate(t.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#1A1714] underline decoration-[#C9A227]/60 underline-offset-4 hover:text-[#5C0A1E]"
                    >
                      Use this card
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
