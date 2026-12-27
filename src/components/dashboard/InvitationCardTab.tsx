"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, ExternalLink, Loader2 } from "lucide-react";
import {
  CARD_FILTERS,
  filterCardTemplates,
  resolveCardTemplate,
  type CardEventTag,
  type CardTemplate,
} from "@/lib/card-templates";
import { formatIndianDate, formatWeddingDate } from "@/lib/format";
import { InvitationCardPreview } from "@/components/InvitationCardPreview";
import type { DashboardWedding } from "./types";

/** Draw the selected card (artwork + names/date/venue) to a 900×1200 PNG. */
async function downloadCardPng(
  template: CardTemplate,
  wedding: DashboardWedding
): Promise<void> {
  const W = 900;
  const H = 1200;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  await document.fonts.ready.catch(() => undefined);

  if (template.artwork) {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Artwork load failed"));
      img.src = template.artwork as string;
    });
    ctx.drawImage(img, 0, 0, W, H);
    if (template.textTone === "light") {
      const g = ctx.createRadialGradient(W / 2, H * 0.47, 60, W / 2, H * 0.47, 430);
      g.addColorStop(0, "rgba(10,6,24,0.52)");
      g.addColorStop(1, "rgba(10,6,24,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#7a0e2a");
    g.addColorStop(0.55, "#5C0A1E");
    g.addColorStop(1, "#420615");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(201,162,39,.75)";
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.strokeStyle = "rgba(201,162,39,.4)";
    ctx.strokeRect(56, 56, W - 112, H - 112);
  }

  const cy =
    template.textZone === "upper" ? H * 0.3 : template.textZone === "middle-band" ? H * 0.47 : H * 0.5;
  ctx.textAlign = "center";
  if (template.textTone === "light") {
    ctx.shadowColor = "rgba(0,0,0,.6)";
    ctx.shadowBlur = 14;
  }

  ctx.fillStyle = template.accentSoft;
  ctx.font = "600 30px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("॥ शुभ विवाह ॥", W / 2, cy - 150);

  // Names — shrink to fit one line, else stack.
  const names = `${wedding.partner1Name} & ${wedding.partner2Name}`;
  let size = 104;
  ctx.fillStyle = template.accent;
  do {
    ctx.font = `${size}px 'Great Vibes', cursive`;
    size -= 6;
  } while (ctx.measureText(names).width > W * 0.78 && size > 44);
  if (ctx.measureText(names).width > W * 0.78) {
    ctx.font = "88px 'Great Vibes', cursive";
    ctx.fillText(wedding.partner1Name, W / 2, cy - 40);
    ctx.fillStyle = template.accentSoft;
    ctx.font = "italic 54px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText("&", W / 2, cy + 22);
    ctx.fillStyle = template.accent;
    ctx.font = "88px 'Great Vibes', cursive";
    ctx.fillText(wedding.partner2Name, W / 2, cy + 104);
  } else {
    ctx.fillText(names, W / 2, cy - 10);
  }

  // Gold rule with diamond
  ctx.shadowBlur = 0;
  ctx.strokeStyle = template.accentSoft;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 150, cy + 58);
  ctx.lineTo(W / 2 - 22, cy + 58);
  ctx.moveTo(W / 2 + 22, cy + 58);
  ctx.lineTo(W / 2 + 150, cy + 58);
  ctx.stroke();
  ctx.fillStyle = template.accentSoft;
  ctx.save();
  ctx.translate(W / 2, cy + 58);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-6, -6, 12, 12);
  ctx.restore();

  if (template.textTone === "light") {
    ctx.shadowColor = "rgba(0,0,0,.6)";
    ctx.shadowBlur = 12;
  }
  ctx.fillStyle = template.accent;
  ctx.font = "600 42px 'Cormorant Garamond', Georgia, serif";
  ctx.fillText(
    formatWeddingDate(wedding.weddingDate, "en").toUpperCase(),
    W / 2,
    cy + 128
  );
  const venue = [wedding.venueName, wedding.venueAddress].filter(Boolean).join(", ");
  if (venue) {
    ctx.fillStyle = template.accentSoft;
    ctx.font = "500 34px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText(venue, W / 2, cy + 182, W * 0.8);
  }
  ctx.shadowBlur = 0;
  ctx.fillStyle = template.accentSoft;
  ctx.font = "600 24px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("AREONE · SHAGUN WITH MEANING", W / 2, H - 54);

  const link = document.createElement("a");
  link.download = `areone-${template.id}-card.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function InvitationCardTab({
  wedding,
  onRefresh,
}: {
  wedding: DashboardWedding;
  onRefresh: () => Promise<void> | void;
}) {
  const savedTemplate = resolveCardTemplate(wedding.cardTemplateId);
  const [filter, setFilter] = useState<CardEventTag | "all-templates">("all-templates");
  const [selectedId, setSelectedId] = useState(savedTemplate.id);
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const templates = useMemo(() => filterCardTemplates(filter), [filter]);
  const selected = resolveCardTemplate(selectedId);
  const isSaved = selected.id === savedTemplate.id;
  const guestUrl =
    typeof window === "undefined"
      ? `/w/${wedding.slug}`
      : `${window.location.origin}/w/${wedding.slug}`;

  async function handleSelect() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/weddings/${wedding.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardTemplateId: selected.id }),
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload.error || "Card design save nahi hua.");
      }
      await onRefresh();
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 2600);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Card design save nahi hua.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(guestUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setError("Link copy nahi hua — guest page kholkar address bar se copy karein.");
    }
  }

  async function handleDownload() {
    setDownloading(true);
    setError(null);
    try {
      await downloadCardPng(selected, wedding);
    } catch {
      setError("Card image download nahi hua. Dobara koshish karein.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="invite-eyebrow text-[#C9A227]">Invitation Card</p>
          <h2 className="font-editorial mt-2 text-3xl text-[#FAF7F0]">
            Aapka card, aapki pehchaan
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#EEE7DA]/70">
            Design chunein — yehi card guests ko aapke wedding page par dikhega,
            RSVP aur shagun ke saath juda hua. Preview bilkul free hai.
          </p>
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#EEE7DA]/60">
          Live design: <span className="text-[#F6E7C1]">{savedTemplate.name}</span>
        </p>
      </div>

      {/* Event filter chips */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by function">
        {CARD_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
            className={`min-h-[40px] rounded-full border px-4 text-xs font-semibold uppercase tracking-[0.12em] transition ${
              filter === f.id
                ? "border-[#C9A227] bg-[#5C0A1E] text-[#F6E7C1]"
                : "border-[#FAF7F0]/20 text-[#EEE7DA]/70 hover:border-[#C9A227]/60 hover:text-[#FAF7F0]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="rounded-2xl border border-[#E3A08F]/40 bg-[#E3A08F]/10 px-4 py-3 text-sm text-[#E3A08F]">
          {error}
        </p>
      )}
      {savedFlash && (
        <p className="flex items-center gap-2 rounded-2xl border border-[#C9A227]/50 bg-[#5C0A1E]/60 px-4 py-3 text-sm font-medium text-[#F6E7C1]">
          <Check className="h-4 w-4 text-[#C9A227]" />
          Card design save ho gaya — guests ko ab yehi dikhega.
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Gallery */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {templates.map((t) => {
            const active = t.id === selected.id;
            const live = t.id === savedTemplate.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                aria-pressed={active}
                className={`group overflow-hidden rounded-[20px] border text-left transition ${
                  active
                    ? "border-[#C9A227] ring-2 ring-[#C9A227]/70"
                    : "border-[#FAF7F0]/15 hover:border-[#C9A227]/50"
                }`}
              >
                <InvitationCardPreview
                  template={t}
                  partner1Name={wedding.partner1Name}
                  partner2Name={wedding.partner2Name}
                  dateLabel={formatIndianDate(wedding.weddingDate)}
                />
                <span className="flex items-center justify-between gap-2 bg-[#1E1B18] px-3.5 py-2.5">
                  <span>
                    <span className="block text-sm font-semibold text-[#FAF7F0]">
                      {t.name}
                    </span>
                    <span className="block text-[11px] text-[#EEE7DA]/55">{t.tagline}</span>
                  </span>
                  {live && (
                    <span className="shrink-0 rounded-full bg-[#C9A227] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#420615]">
                      Live
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Live preview + actions */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <div className="overflow-hidden rounded-[24px] border border-[#C9A227]/50 shadow-[0_24px_60px_-18px_rgba(66,6,21,0.8)]">
            <InvitationCardPreview
              template={selected}
              partner1Name={wedding.partner1Name}
              partner2Name={wedding.partner2Name}
              dateLabel={formatWeddingDate(wedding.weddingDate, "en")}
              venueLabel={[wedding.venueName, wedding.venueAddress]
                .filter(Boolean)
                .join(", ") || null}
            />
          </div>
          <h3 className="font-editorial mt-4 text-2xl text-[#FAF7F0]">{selected.name}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[#EEE7DA]/70">
            {selected.description}
          </p>

          <button
            type="button"
            onClick={handleSelect}
            disabled={saving || isSaved}
            className="btn-invite mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full text-xs font-semibold uppercase tracking-[0.16em] disabled:cursor-default disabled:opacity-70"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isSaved ? (
              <Check className="h-4 w-4" />
            ) : null}
            {isSaved ? "Ye design live hai" : "Ye design chunein"}
          </button>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="btn-ivory-ghost min-h-[48px] px-3 text-xs font-semibold uppercase tracking-[0.12em]"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Guest link"}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="btn-ivory-ghost min-h-[48px] px-3 text-xs font-semibold uppercase tracking-[0.12em] disabled:opacity-60"
            >
              {downloading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              PNG card
            </button>
          </div>

          <Link
            href={`/w/${wedding.slug}?preview=1`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#F6E7C1] underline decoration-[#C9A227]/60 underline-offset-4 hover:text-[#FFF9EE]"
          >
            <ExternalLink className="h-4 w-4" />
            Guest page par live dekhein
          </Link>
        </div>
      </div>
    </div>
  );
}
