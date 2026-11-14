"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  X,
} from "lucide-react";
import { QrCodeImage, downloadWeddingQrPng } from "@/components/QrCodeCanvas";
import { formatWeddingDate } from "@/lib/format";
import type { DashboardWedding } from "./types";

interface ShareToolkitProps {
  wedding: DashboardWedding;
  asModal?: boolean;
  onClose?: () => void;
}

export function ShareToolkit({
  wedding,
  asModal = false,
  onClose,
}: ShareToolkitProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const origin = typeof window === "undefined" ? "" : window.location.origin;

  const coupleName = `${wedding.partner1Name} & ${wedding.partner2Name}`;
  const sharePath = `/w/${wedding.slug}`;
  const fullUrl = origin ? `${origin}${sharePath}` : sharePath;

  const whatsappText = encodeURIComponent(
    `We’re so excited to celebrate ${coupleName}’s wedding with you! Your blessings mean the world to us. If you’d like to see what we’re dreaming of (no app or login needed): ${fullUrl}`
  );
  const whatsappUrl = `https://wa.me/?text=${whatsappText}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const el = document.createElement("textarea");
      el.value = fullUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  }

  async function handleDownloadQr() {
    setDownloading(true);
    try {
      await downloadWeddingQrPng({
        url: fullUrl,
        coupleName,
        weddingDate: formatWeddingDate(wedding.weddingDate, "en"),
        filename: `${wedding.slug}-qr.png`,
      });
    } finally {
      setDownloading(false);
    }
  }

  const content = (
    <div className="space-y-5">
      {asModal && (
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B7A991]">
              Share with your guests
            </p>
            <h2 className="font-editorial mt-0.5 text-3xl font-semibold text-[#FAF7F0]">
              {coupleName}
            </h2>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FAF7F0]/12 text-[#EEE7DA]/70 hover:bg-[#FAF7F0]/[0.1]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Shareable URL */}
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#EEE7DA]/55">
          Your private-slug wedding link
        </p>
        <div className="flex items-center gap-2 rounded-2xl border border-[#FAF7F0]/15 bg-[#FAF7F0]/[0.05] p-2 pl-3.5">
          <p className="min-w-0 flex-1 truncate font-mono text-sm text-[#FAF7F0]">
            {fullUrl}
          </p>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-[#B7A991] px-4 text-sm font-semibold text-[#26231F] transition hover:bg-[#C9BCA4]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy link
              </>
            )}
          </button>
        </div>
      </div>

      {/* QR Code + Actions */}
      <div className="flex flex-col items-center gap-5 rounded-2xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-5 sm:flex-row">
        <QrCodeImage
          value={fullUrl || `https://weddinggoals.app${sharePath}`}
          size={176}
          alt={`QR code for ${coupleName}`}
        />
        <div className="flex-1 space-y-2.5 text-center sm:text-left">
          <h3 className="text-base font-semibold text-[#FAF7F0]">
            Invitation QR code
          </h3>
          <p className="text-xs leading-relaxed text-[#EEE7DA]/70">
            Print this card on your wedding invite or share it in your family WhatsApp group. Guests open straight in their browser with zero login.
          </p>

          <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={handleDownloadQr}
              disabled={downloading}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#FAF7F0]/15 bg-[#FAF7F0]/[0.05] px-4 text-sm font-semibold text-[#FAF7F0] hover:bg-[#FAF7F0]/[0.1]"
            >
              <Download className="h-4 w-4 text-[#B7A991]" />
              {downloading ? "Preparing PNG..." : "Download QR PNG"}
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#25855A] px-4 text-sm font-semibold text-white hover:bg-[#1E6E4A]"
            >
              <MessageCircle className="h-4 w-4" />
              Share on WhatsApp
            </a>

            <Link
              href={`/w/${wedding.slug}?preview=1`}
              target="_blank"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#85866B]/40 bg-[#FAF7F0]/[0.05] px-4 text-sm font-semibold text-[#B7A991] hover:bg-[#85866B]/5"
            >
              <ExternalLink className="h-4 w-4" />
              Preview as guest
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  if (!asModal) return content;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#FAF7F0]/12 bg-[#1B1815] p-6 shadow-2xl sm:p-7">
        {content}
      </div>
    </div>
  );
}
