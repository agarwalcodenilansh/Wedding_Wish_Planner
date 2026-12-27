"use client";

import { useState, useSyncExternalStore } from "react";
import {
  X,
  Smartphone,
  Gift,
  Copy,
  Check,
  ExternalLink,
  Heart,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { GUEST_COPY, type SupportedLang } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { QUICK_AMOUNTS } from "@/lib/templates";
import { QrCodeImage } from "@/components/QrCodeCanvas";

export interface PublicGoal {
  id: string;
  title: string;
  description: string;
  image: string | null;
  type: string;
  targetAmount: number | null;
  allowOverfund: boolean;
  // Null when the couple hid amounts: totals never leave the server.
  receivedAmount: number | null;
  pledgedAmount: number | null;
  totalCommitted: number | null;
  publicContributorCount: number | null;
  displayStatus: "open" | "partly_funded" | "claimed" | "funded";
  canClaim: boolean;
  contributors: Array<{
    id: string;
    name: string | null;
    amount: number | null;
    status: string;
  }>;
}

interface GuestClaimSheetProps {
  slug: string;
  coupleName: string;
  allowAnonymous: boolean;
  goal: PublicGoal | null;
  lang: SupportedLang;
  onClose: () => void;
  onClaimSuccess: () => Promise<void> | void;
}

type SheetStep = "form" | "payment" | "thankyou";

interface PaymentReveal {
  upiId: string;
  upiQrImage: string | null;
  upiLink: string;
  coupleName: string;
}

export function GuestClaimSheet({
  slug,
  coupleName,
  allowAnonymous,
  goal,
  lang,
  onClose,
  onClaimSuccess,
}: GuestClaimSheetProps) {
  const t = GUEST_COPY[lang];

  const [step, setStep] = useState<SheetStep>("form");
  const [guestName, setGuestName] = useState("");
  const [amount, setAmount] = useState<string>("");
  const [message, setMessage] = useState("");
  const [method, setMethod] = useState<"upi" | "cash">("upi");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentData, setPaymentData] = useState<PaymentReveal | null>(null);
  const [submittedName, setSubmittedName] = useState<string>("");
  const [submittedAmount, setSubmittedAmount] = useState<number | null>(null);
  const [submittedMethod, setSubmittedMethod] = useState<"upi" | "cash">("upi");
  const [copied, setCopied] = useState(false);
  // One idempotency key per sheet opening: double-taps/retries replay
  // the same claim instead of double-pledging.
  const [idempotencyKey, setIdempotencyKey] = useState<string>("");
  const [claimId, setClaimId] = useState<string | null>(null);
  const [cancelToken, setCancelToken] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const isMobileDevice = useSyncExternalStore(
    () => () => {},
    () =>
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      window.innerWidth < 768,
    () => false
  );

  // Reset the sheet whenever a different goal is opened
  // (React "adjust state during render" pattern).
  const [lastGoalId, setLastGoalId] = useState<string | null>(null);
  if (goal && goal.id !== lastGoalId) {
    setLastGoalId(goal.id);
    setStep("form");
    setError(null);
    setPaymentData(null);
    setCopied(false);
    setIdempotencyKey(crypto.randomUUID());
    setClaimId(null);
    setCancelToken(null);
    setCancelled(false);
    // Pre-suggest a warm amount for contribution/open goals, empty for item goals
    setAmount(goal.type === "item" ? "" : "2100");
    setMethod(goal.type === "item" ? "cash" : "upi");
  }

  if (!goal) return null;

  const needsAmount = goal.type === "contribution" || goal.type === "open";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!goal) return;
    setError(null);

    const trimmedName = guestName.trim();
    if (!trimmedName && !allowAnonymous) {
      setError(t.errorNameRequired);
      return;
    }

    let numericAmount: number | null = null;
    if (needsAmount) {
      const parsed = Number(amount);
      if (
        !Number.isFinite(parsed) ||
        !Number.isInteger(parsed) ||
        parsed < 100 ||
        parsed > 1000000
      ) {
        setError(t.errorAmountRange);
        return;
      }
      numericAmount = parsed;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/w/${encodeURIComponent(slug)}/claims`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalId: goal.id,
          guestName: trimmedName,
          amount: numericAmount,
          message: message.trim(),
          method,
          idempotencyKey: idempotencyKey || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 409) {
        setError(data.error || t.errorAlreadyTaken);
        await onClaimSuccess();
        return;
      }

      if (!res.ok) {
        setError(data.error || t.errorGeneric);
        return;
      }

      setClaimId(data.claim?.id ?? null);
      setCancelToken(data.cancelToken ?? null);
      setSubmittedName(data.claim?.guestName || trimmedName || t.aFriend);
      setSubmittedAmount(data.claim?.amount ?? numericAmount);
      setSubmittedMethod(method);
      await onClaimSuccess();

      if (method === "upi" && data.payment) {
        setPaymentData(data.payment);
        setStep("payment");
      } else {
        setStep("thankyou");
      }
    } catch {
      setError(t.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancelPledge() {
    if (!claimId || !cancelToken || cancelling) return;
    if (
      !window.confirm(
        lang === "hi"
          ? "Apna vaada radd karein? Ye goal dusre mehmaanon ke liye phir se khul jayega."
          : "Cancel this pledge? The goal will open up again for other guests."
      )
    ) {
      return;
    }
    setCancelling(true);
    try {
      const res = await fetch(
        `/api/w/${encodeURIComponent(slug)}/claims/${encodeURIComponent(claimId)}/cancel`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cancelToken }),
        }
      );
      if (res.ok) {
        setCancelled(true);
        setPaymentData(null);
        setStep("thankyou");
        await onClaimSuccess();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || t.errorGeneric);
      }
    } catch {
      setError(t.errorGeneric);
    } finally {
      setCancelling(false);
    }
  }

  async function handleCopyUpi() {
    if (!paymentData?.upiId) return;
    try {
      await navigator.clipboard.writeText(paymentData.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy
      const el = document.createElement("textarea");
      el.value = paymentData.upiId;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#231B16]/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop tap to close only on form/thankyou */}
      <div
        className="absolute inset-0"
        onClick={() => {
          if (step !== "payment") onClose();
        }}
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[#FDFBF7] px-5 pb-7 pt-5 shadow-2xl sm:rounded-3xl sm:px-7 sm:py-7">
        {/* Top drag handle on mobile */}
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[#EAE2D6] sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6F7D61]">
              {step === "form"
                ? t.claimSheetTitle
                : step === "payment"
                  ? t.paymentTitle
                  : coupleName}
            </p>
            <h2 className="font-editorial mt-0.5 text-2xl font-semibold text-[#231B16] sm:text-3xl">
              {step === "thankyou"
                ? t.thankYouHeading(submittedName)
                : goal.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#EAE2D6] bg-white text-[#5E5148] transition hover:bg-[#F7F1E8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* STEP 1: CLAIM FORM */}
        {step === "form" && (
          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            {goal.type === "item" && (
              <div className="rounded-2xl border border-[#EAE2D6] bg-[#F7F1E8] px-4 py-3 text-sm text-[#5E5148]">
                {t.itemGoalConfirmNote}
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Guest Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="guest-name"
                className="flex items-center justify-between text-base font-medium text-[#231B16]"
              >
                <span>{t.yourNameLabel}</span>
                {allowAnonymous && (
                  <span className="text-xs font-normal text-[#8C7D72]">
                    {t.optionalTag}
                  </span>
                )}
              </label>
              <input
                id="guest-name"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder={t.yourNamePlaceholder}
                maxLength={80}
                autoComplete="name"
                className="min-h-[52px] w-full rounded-2xl border border-[#DDD3C5] bg-white px-4 text-base text-[#231B16] placeholder:text-[#A3968A] focus:border-[#6F7D61] focus:outline-none focus:ring-2 focus:ring-[#6F7D61]/20"
              />
            </div>

            {/* Amount (for contribution and open goals) */}
            {needsAmount && (
              <div className="space-y-2">
                <label
                  htmlFor="guest-amount"
                  className="flex items-center justify-between text-base font-medium text-[#231B16]"
                >
                  <span>{t.amountLabel}</span>
                  <span className="text-xs font-normal text-[#8C7D72]">
                    {t.amountHint}
                  </span>
                </label>

                <div className="grid grid-cols-4 gap-2">
                  {QUICK_AMOUNTS.map((preset) => {
                    const active = Number(amount) === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmount(String(preset))}
                        className={`min-h-[44px] rounded-xl border text-sm font-semibold tabular-nums transition ${
                          active
                            ? "border-[#6F7D61] bg-[#6F7D61] text-white shadow-sm"
                            : "border-[#DDD3C5] bg-white text-[#231B16] hover:border-[#6F7D61]/50"
                        }`}
                      >
                        {formatINR(preset)}
                      </button>
                    );
                  })}
                </div>

                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-[#5E5148]">
                    ₹
                  </span>
                  <input
                    id="guest-amount"
                    type="number"
                    inputMode="numeric"
                    min={100}
                    max={1000000}
                    step={1}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="2100"
                    className="min-h-[52px] w-full rounded-2xl border border-[#DDD3C5] bg-white pl-9 pr-4 text-lg font-semibold tabular-nums text-[#231B16] focus:border-[#6F7D61] focus:outline-none focus:ring-2 focus:ring-[#6F7D61]/20"
                  />
                </div>
              </div>
            )}

            {/* Method selection: UPI vs Cash at Wedding */}
            <div className="space-y-2">
              <p className="text-base font-medium text-[#231B16]">
                {t.howToGiftLabel}
              </p>
              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => setMethod("upi")}
                  className={`flex min-h-[60px] items-center gap-3.5 rounded-2xl border p-3.5 text-left transition ${
                    method === "upi"
                      ? "border-[#6F7D61] bg-[#6F7D61]/5 ring-2 ring-[#6F7D61]/20"
                      : "border-[#DDD3C5] bg-white hover:border-[#6F7D61]/40"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      method === "upi"
                        ? "bg-[#6F7D61] text-white"
                        : "bg-[#F7F1E8] text-[#5E5148]"
                    }`}
                  >
                    <Smartphone className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold text-[#231B16]">
                      {t.payByUpi}
                    </span>
                    <span className="block text-xs text-[#5E5148]">
                      {t.payByUpiSub}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setMethod("cash")}
                  className={`flex min-h-[60px] items-center gap-3.5 rounded-2xl border p-3.5 text-left transition ${
                    method === "cash"
                      ? "border-[#6F7D61] bg-[#6F7D61]/5 ring-2 ring-[#6F7D61]/20"
                      : "border-[#DDD3C5] bg-white hover:border-[#6F7D61]/40"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      method === "cash"
                        ? "bg-[#6F7D61] text-white"
                        : "bg-[#F7F1E8] text-[#5E5148]"
                    }`}
                  >
                    <Gift className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold text-[#231B16]">
                      {t.cashOption}
                    </span>
                    <span className="block text-xs text-[#5E5148]">
                      {t.cashOptionSub}
                    </span>
                  </span>
                </button>
              </div>
            </div>

            {/* Personal message (optional) */}
            <div className="space-y-1.5">
              <label
                htmlFor="guest-message"
                className="flex items-center justify-between text-base font-medium text-[#231B16]"
              >
                <span>{t.messageLabel}</span>
                <span className="text-xs font-normal text-[#8C7D72]">
                  {t.optionalTag} · {message.length}/300
                </span>
              </label>
              <textarea
                id="guest-message"
                rows={3}
                maxLength={300}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t.messagePlaceholder}
                className="w-full rounded-2xl border border-[#DDD3C5] bg-white px-4 py-3 text-base text-[#231B16] placeholder:text-[#A3968A] focus:border-[#6F7D61] focus:outline-none focus:ring-2 focus:ring-[#6F7D61]/20"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[54px] w-full rounded-2xl bg-[#6F7D61] px-6 text-base font-semibold text-white shadow-sm transition hover:bg-[#58654B] active:scale-[0.99] disabled:opacity-60"
            >
              {submitting ? t.submittingBtn : t.continueBtn}
            </button>
          </form>
        )}

        {/* STEP 2: UPI PAYMENT SCREEN */}
        {step === "payment" && paymentData && (
          <div className="mt-5 space-y-5">
            {submittedAmount && (
              <div className="rounded-2xl border border-[#EAE2D6] bg-white px-4 py-3.5 text-center">
                <p className="text-xs font-medium uppercase tracking-wider text-[#8C7D72]">
                  {t.amountLabel}
                </p>
                <p className="mt-0.5 text-3xl font-bold tabular-nums text-[#231B16]">
                  {formatINR(submittedAmount)}
                </p>
              </div>
            )}

            <div className="flex flex-col items-center rounded-3xl border border-[#EAE2D6] bg-white p-5 text-center shadow-sm">
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#E9F5EE] px-3 py-1 text-xs font-medium text-[#2D6A4F]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.paymentNote(paymentData.coupleName)}
              </div>

              {paymentData.upiQrImage ? (
                <img
                  src={paymentData.upiQrImage}
                  alt="Couple UPI QR Code"
                  className="h-56 w-56 rounded-2xl border border-[#EAE2D6] bg-white object-contain p-2"
                />
              ) : (
                <QrCodeImage
                  value={paymentData.upiLink}
                  size={224}
                  alt={`UPI QR code for ${paymentData.coupleName}`}
                />
              )}

              <p className="mt-3 text-sm text-[#5E5148]">{t.scanQrPrompt}</p>

              {/* UPI ID + Copy button */}
              <div className="mt-4 flex w-full items-center justify-between gap-2 rounded-2xl border border-[#EAE2D6] bg-[#FDFBF7] px-3.5 py-2.5">
                <div className="min-w-0 text-left">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#8C7D72]">
                    {t.upiIdLabel}
                  </p>
                  <p className="truncate font-mono text-sm font-semibold text-[#231B16]">
                    {paymentData.upiId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[#DDD3C5] bg-white px-3.5 text-sm font-medium text-[#231B16] transition hover:bg-[#F7F1E8]"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#2D6A4F]" />
                      <span className="text-[#2D6A4F]">{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#5E5148]" />
                      <span>{t.copyUpi}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Mobile UPI deep link button (PRD Section 27) */}
            {isMobileDevice ? (
              <a
                href={paymentData.upiLink}
                className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#6F7D61] px-6 text-base font-semibold text-white shadow-sm transition hover:bg-[#58654B]"
              >
                <span>{t.payNowBtn}</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            ) : (
              <p className="rounded-2xl bg-[#F7F1E8] px-4 py-3 text-center text-sm text-[#5E5148]">
                {t.desktopQrNote}
              </p>
            )}

            {cancelToken && (
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelPledge}
                className="min-h-[44px] w-full rounded-2xl px-6 text-sm font-medium text-[#8C7D72] underline-offset-4 hover:underline disabled:opacity-60"
              >
                {lang === "hi"
                  ? "Mann badal gaya? Vaada radd karein"
                  : "Changed your mind? Cancel this pledge"}
              </button>
            )}

            <button
              type="button"
              onClick={() => setStep("thankyou")}
              className={`min-h-[54px] w-full rounded-2xl px-6 text-base font-semibold transition ${
                isMobileDevice
                  ? "border-2 border-[#2D6A4F] bg-white text-[#2D6A4F] hover:bg-[#E9F5EE]"
                  : "bg-[#2D6A4F] text-white shadow-sm hover:bg-[#24553F]"
              }`}
            >
              {t.ivePaidBtn}
            </button>
          </div>
        )}

        {/* STEP 3: THANK YOU SCREEN */}
        {step === "thankyou" && (
          <div className="mt-6 space-y-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E9F5EE] text-[#2D6A4F]">
              <Heart className="h-8 w-8 fill-[#2D6A4F]" />
            </div>

            <div className="space-y-2">
              {submittedAmount && (
                <p className="inline-block rounded-full bg-[#F7F1E8] px-4 py-1 text-base font-semibold tabular-nums text-[#231B16]">
                  {formatINR(submittedAmount)} · {goal.title}
                </p>
              )}
              <p className="mx-auto max-w-sm text-base leading-relaxed text-[#5E5148]">
                {cancelled
                  ? lang === "hi"
                    ? "Aapka vaada radd ho gaya hai. Koi baat nahi — aapki upasthiti hi sabse bada uphaar hai."
                    : "Your pledge has been cancelled. No worries — your presence is the greatest gift."
                  : submittedMethod === "cash"
                    ? t.thankYouCashBody(coupleName)
                    : t.thankYouBody(coupleName)}
              </p>
              {!cancelled && (
                <p className="mx-auto max-w-sm text-xs leading-relaxed text-[#8C7D72]">
                  {lang === "hi"
                    ? "Agar 14 din me uphaar nahi pahuncha, to ye vaada apne aap khatm ho jayega aur goal dusron ke liye khul jayega."
                    : "If the gift doesn't arrive within 14 days, this pledge expires on its own and the goal reopens for others."}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[54px] w-full rounded-2xl bg-[#6F7D61] px-6 text-base font-semibold text-white shadow-sm transition hover:bg-[#58654B]"
            >
              {t.backToPageBtn}
            </button>
            {!cancelled && cancelToken && (
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelPledge}
                className="min-h-[44px] w-full rounded-2xl px-6 text-sm font-medium text-[#8C7D72] underline-offset-4 hover:underline disabled:opacity-60"
              >
                {lang === "hi"
                  ? "Mann badal gaya? Vaada radd karein"
                  : "Changed your mind? Cancel this pledge"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
