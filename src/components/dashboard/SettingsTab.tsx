"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ExternalLink,
  PauseCircle,
  QrCode,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { buildUpiLink, isValidUpiId } from "@/lib/format";
import { CURRENCIES, isValidPaymentLink } from "@/lib/money";
import { TIMEZONES } from "@/lib/cultural";
import { IMAGE_PRESETS } from "@/lib/templates";
import { ImagePicker } from "@/components/ImagePicker";
import { QrCodeImage } from "@/components/QrCodeCanvas";
import { ShareToolkit } from "./ShareModal";
import type { DashboardWedding } from "./types";

interface SettingsTabProps {
  wedding: DashboardWedding;
  onRefresh: () => Promise<void>;
}

export function SettingsTab({ wedding, onRefresh }: SettingsTabProps) {
  const router = useRouter();

  // Privacy & page status
  const [showNames, setShowNames] = useState(wedding.showNames);
  const [showAmounts, setShowAmounts] = useState(wedding.showAmounts);
  const [allowAnonymous, setAllowAnonymous] = useState(wedding.allowAnonymous);
  const [isPaused, setIsPaused] = useState(wedding.isPaused);
  const [language, setLanguage] = useState<"en" | "hi">(
    wedding.language === "hi" ? "hi" : "en"
  );

  // Story & UPI
  const [partner1Name, setPartner1Name] = useState(wedding.partner1Name);
  const [partner2Name, setPartner2Name] = useState(wedding.partner2Name);
  const [weddingDate, setWeddingDate] = useState(wedding.weddingDate);
  const [story, setStory] = useState(wedding.story);
  const [coverImage, setCoverImage] = useState<string | null>(wedding.coverImage);
  const [currency, setCurrency] = useState(wedding.currency ?? "INR");
  const [timezone, setTimezone] = useState(wedding.timezone ?? "Asia/Kolkata");
  const [upiId, setUpiId] = useState(wedding.upiId ?? "");
  const [upiQrImage, setUpiQrImage] = useState<string | null>(wedding.upiQrImage);
  const [paymentLink, setPaymentLink] = useState(wedding.paymentLink ?? "");
  const [bankDetails, setBankDetails] = useState(wedding.bankDetails ?? "");

  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [savingDetails, setSavingDetails] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [showTestUpi, setShowTestUpi] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function patchWedding(
    payload: Record<string, unknown>,
    successMsg: string,
    mode: "privacy" | "details"
  ) {
    setError(null);
    setSavedBanner(null);
    if (mode === "privacy") setSavingPrivacy(true);
    else setSavingDetails(true);

    try {
      const res = await fetch(`/api/weddings/${wedding.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not save changes.");
        return;
      }
      setSavedBanner(successMsg);
      await onRefresh();
    } finally {
      setSavingPrivacy(false);
      setSavingDetails(false);
    }
  }

  async function toggleSetting(
    field: "showNames" | "showAmounts" | "allowAnonymous" | "isPaused",
    nextVal: boolean
  ) {
    if (field === "showNames") setShowNames(nextVal);
    if (field === "showAmounts") setShowAmounts(nextVal);
    if (field === "allowAnonymous") setAllowAnonymous(nextVal);
    if (field === "isPaused") setIsPaused(nextVal);

    await patchWedding(
      { [field]: nextVal },
      "Privacy & page visibility updated immediately.",
      "privacy"
    );
  }

  async function handleSaveDetails(e: React.FormEvent) {
    e.preventDefault();
    if (upiId.trim() && !isValidUpiId(upiId)) {
      setError("That UPI ID doesn't look right (e.g., name@okhdfcbank) — fix it or leave it blank.");
      return;
    }
    if (paymentLink.trim() && !isValidPaymentLink(paymentLink)) {
      setError("Please paste a full payment link starting with https://, or leave it blank.");
      return;
    }
    await patchWedding(
      {
        partner1Name,
        partner2Name,
        weddingDate,
        story,
        coverImage,
        currency,
        timezone,
        upiId: upiId.trim() || null,
        // Changing the UPI ID clears the old QR server-side; send the
        // QR only when the ID is unchanged or a new QR was uploaded.
        ...(upiId.trim() === (wedding.upiId ?? "") || upiQrImage !== wedding.upiQrImage
          ? { upiQrImage: upiId.trim() ? upiQrImage : null }
          : {}),
        paymentLink: paymentLink.trim() || null,
        bankDetails: bankDetails.trim() || null,
      },
      "Wedding page & payment details saved.",
      "details"
    );
  }

  async function handleDeletePage() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/weddings/${wedding.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.push("/couple/setup");
        router.refresh();
      }
    } finally {
      setDeleting(false);
    }
  }

  const coupleName = `${partner1Name || wedding.partner1Name} & ${
    partner2Name || wedding.partner2Name
  }`;

  const testPayLink = isValidUpiId(upiId)
    ? buildUpiLink({
        upiId,
        coupleName,
        amount: 1,
        note: "Test ₹1 verification for AreOne",
      })
    : "";

  return (
    <div className="space-y-6">
      {savedBanner && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#2F6B3A]/30 bg-[#2F6B3A]/12 px-4 py-3 text-sm font-medium text-[#2F6B3A]">
          <Check className="h-4 w-4 text-[#2F6B3A]" />
          <span>{savedBanner}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-[#1A1714]/30 bg-[#1A1714]/15 px-4 py-3 text-sm font-medium text-[#5A5348]">
          {error}
        </div>
      )}

      {/* Share Toolkit */}
      <section className="rounded-3xl border border-[#1A1714]/12 bg-white p-5 sm:p-7">
        <h2 className="font-editorial text-2xl font-semibold text-[#1A1714]">
          Share your wedding page
        </h2>
        <div className="mt-4">
          <ShareToolkit wedding={wedding} />
        </div>
      </section>

      {/* Privacy & Page Controls */}
      <section className="space-y-4 rounded-3xl border border-[#1A1714]/12 bg-white p-5 sm:p-7">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#2F6B3A]" />
          <h2 className="font-editorial text-2xl font-semibold text-[#1A1714]">
            Guest privacy & page status
          </h2>
        </div>
        <p className="text-sm text-[#5A5348]">
          Changes apply instantly to your live guest page. Personal messages from guests are always kept private.
        </p>

        <div className="space-y-3 pt-1">
          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#1A1714]/12 bg-white p-4">
            <div>
              <p className="text-sm font-semibold text-[#1A1714]">
                Let guests see who else has gifted
              </p>
              <p className="mt-0.5 text-xs text-[#5A5348]">
                Shows contributor names on goals and giver names on the “Already with us” list. Default: OFF.
              </p>
            </div>
            <input
              type="checkbox"
              disabled={savingPrivacy}
              checked={showNames}
              onChange={(e) => toggleSetting("showNames", e.target.checked)}
              className="mt-1 h-5 w-5 accent-[#1A1714]"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#1A1714]/12 bg-white p-4">
            <div>
              <p className="text-sm font-semibold text-[#1A1714]">
                Show amounts to other guests
              </p>
              <p className="mt-0.5 text-xs text-[#5A5348]">
                Shows individual gift amounts next to contributions. Progress bars always show total progress. Default: OFF.
              </p>
            </div>
            <input
              type="checkbox"
              disabled={savingPrivacy}
              checked={showAmounts}
              onChange={(e) => toggleSetting("showAmounts", e.target.checked)}
              className="mt-1 h-5 w-5 accent-[#1A1714]"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#1A1714]/12 bg-white p-4">
            <div>
              <p className="text-sm font-semibold text-[#1A1714]">
                Allow guests to gift without entering a name
              </p>
              <p className="mt-0.5 text-xs text-[#5A5348]">
                Makes the name field optional on the guest claim form.
              </p>
            </div>
            <input
              type="checkbox"
              disabled={savingPrivacy}
              checked={allowAnonymous}
              onChange={(e) => toggleSetting("allowAnonymous", e.target.checked)}
              className="mt-1 h-5 w-5 accent-[#1A1714]"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#D9B98A]/35 bg-[#D9B98A]/10 p-4">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-[#8A6D1F]">
                <PauseCircle className="h-4 w-4 text-[#8A6D1F]" />
                Pause gifting on your page
              </p>
              <p className="mt-0.5 text-xs text-[#8A6D1F]">
                Shows guests a friendly “The couple has paused gifting” banner and disables new claims (great after the wedding!).
              </p>
            </div>
            <input
              type="checkbox"
              disabled={savingPrivacy}
              checked={isPaused}
              onChange={(e) => toggleSetting("isPaused", e.target.checked)}
              className="mt-1 h-5 w-5 accent-[#D9B98A]"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1A1714]/12 bg-white p-4">
            <div>
              <p className="text-sm font-semibold text-[#1A1714]">
                Default guest page language
              </p>
              <p className="text-xs text-[#5A5348]">
                Guests can always switch between English and Hindi themselves.
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-[#1A1714]/15 bg-white p-1">
              {(["en", "hi"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setLanguage(code);
                    patchWedding(
                      { language: code },
                      "Default guest page language updated.",
                      "privacy"
                    );
                  }}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    language === code
                      ? "bg-[#1A1714] text-white"
                      : "text-[#5A5348]"
                  }`}
                >
                  {code === "en" ? "English" : "हिंदी"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Edit Story, Cover & UPI Details */}
      <form
        onSubmit={handleSaveDetails}
        className="space-y-5 rounded-3xl border border-[#1A1714]/12 bg-white p-5 sm:p-7"
      >
        <h2 className="font-editorial text-2xl font-semibold text-[#1A1714]">
          Page details & payment methods
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#1A1714]">
              Partner 1 name
            </label>
            <input
              type="text"
              value={partner1Name}
              onChange={(e) => setPartner1Name(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#1A1714]/15 px-3.5 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#1A1714]">
              Partner 2 name
            </label>
            <input
              type="text"
              value={partner2Name}
              onChange={(e) => setPartner2Name(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#1A1714]/15 px-3.5 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-[#1A1714]">
            Wedding date
          </label>
          <input
            type="date"
            value={weddingDate}
            onChange={(e) => setWeddingDate(e.target.value)}
            className="min-h-[46px] w-full rounded-xl border border-[#1A1714]/15 px-3.5 text-sm sm:w-64"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#1A1714]">Gift currency</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#1A1714]/15 bg-white px-3.5 text-sm"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name} ({c.symbol})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#1A1714]">Wedding timezone</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#1A1714]/15 bg-white px-3.5 text-sm"
            >
              {TIMEZONES.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <label className="font-semibold text-[#1A1714]">Short story</label>
            <span className="text-[#5A5348]">{story.length}/300</span>
          </div>
          <textarea
            rows={3}
            maxLength={300}
            value={story}
            onChange={(e) => setStory(e.target.value)}
            className="w-full rounded-xl border border-[#1A1714]/15 px-3.5 py-2.5 text-sm"
          />
        </div>

        <ImagePicker
          label="Cover photo"
          theme="dark"
          value={coverImage}
          onChange={setCoverImage}
          presets={IMAGE_PRESETS}
        />

        <div className="border-t border-[#1A1714]/10 pt-5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#1A1714]">
              UPI ID — optional, India (shown to guests only after claiming a goal)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="name@okhdfcbank"
                className="min-h-[46px] flex-1 rounded-xl border border-[#1A1714]/15 px-3.5 font-mono text-sm"
              />
              {isValidUpiId(upiId) && (
                <button
                  type="button"
                  onClick={() => setShowTestUpi(true)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#1A1714] px-4 text-xs font-semibold text-[#8A6D1F] hover:bg-[#1A1714]/5"
                >
                  <QrCode className="h-4 w-4" />
                  Test Pay ₹1
                </button>
              )}
            </div>
          </div>

          <div className="mt-4">
            <ImagePicker
              label="Optional uploaded UPI QR image"
              theme="dark"
              value={upiQrImage}
              onChange={setUpiQrImage}
              maxWidth={560}
              helperText="Leave empty to auto-generate QR from your UPI ID"
              aspectClass="aspect-square max-w-[180px]"
            />
          </div>
        </div>

        <div className="space-y-4 border-t border-[#1A1714]/10 pt-5">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#1A1714]">
              PayPal / payment link — optional (shown only after a guest claims)
            </label>
            <input
              type="url"
              value={paymentLink}
              onChange={(e) => setPaymentLink(e.target.value)}
              placeholder="https://paypal.me/yourname"
              className="min-h-[46px] w-full rounded-xl border border-[#1A1714]/15 px-3.5 font-mono text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#1A1714]">
              Bank details — optional (shown only to guests who choose bank transfer)
            </label>
            <textarea
              rows={3}
              maxLength={1000}
              value={bankDetails}
              onChange={(e) => setBankDetails(e.target.value)}
              placeholder={"Account name: …\nIBAN / account number: …\nBank & branch / SWIFT: …"}
              className="w-full rounded-xl border border-[#1A1714]/15 px-3.5 py-2.5 font-mono text-sm"
            />
          </div>
          <p className="text-xs text-[#5A5348]">
            All payment methods are optional. With none set, guests can still gift in person at the wedding.
          </p>
        </div>

        <button
          type="submit"
          disabled={savingDetails}
          className="min-h-[48px] rounded-2xl bg-[#1A1714] px-6 text-sm font-semibold text-white hover:bg-[#1A1714] disabled:opacity-50"
        >
          {savingDetails ? "Saving changes..." : "Save page & payment details"}
        </button>
      </form>

      {/* Danger Zone: Permanently Delete Page */}
      <section className="rounded-3xl border border-[#1A1714]/25 bg-[#E3A08F]/10 p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[#5A5348]">
              Delete wedding page & all data
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#B3402A]">
              Permanently deletes your wedding page, goals, guest claims, and received gifts list. This cannot be undone.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDeleteConfirmText("");
              setShowDeleteModal(true);
            }}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#1A1714] bg-white px-4 text-xs font-semibold text-[#8A6D1F] hover:bg-[#1A1714] hover:text-white"
          >
            <Trash2 className="h-4 w-4" />
            Delete page
          </button>
        </div>
      </section>

      {/* Test Pay ₹1 Modal */}
      {showTestUpi && testPayLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl font-semibold text-[#1A1714]">
                Pay ₹1 to yourself
              </h3>
              <button
                type="button"
                onClick={() => setShowTestUpi(false)}
                className="rounded-full p-1.5 text-[#5A5348] hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1.5 text-xs text-[#5A5348]">
              Verify that <strong className="font-mono text-[#1A1714]">{upiId}</strong>{" "}
              reaches your bank account cleanly.
            </p>
            <div className="mt-4 flex justify-center">
              <QrCodeImage value={testPayLink} size={200} alt="Test ₹1 QR" />
            </div>
            <div className="mt-5 flex flex-col gap-2">
              <a
                href={testPayLink}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1A1714] text-sm font-semibold text-white"
              >
                Open UPI app (₹1)
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => setShowTestUpi(false)}
                className="min-h-[42px] rounded-xl border border-[#1A1714]/12 text-xs font-semibold text-[#5A5348]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Permanent Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[#1A1714]/12 bg-white p-6 shadow-2xl">
            <h3 className="font-editorial text-2xl font-semibold text-[#B3402A]">
              Permanently delete your wedding page?
            </h3>
            <p className="mt-2 text-sm text-[#5A5348]">
              All goals, guest claims, personal notes, and received gifts will be permanently removed. Type{" "}
              <strong className="font-mono text-[#1A1714]">DELETE</strong> below to confirm.
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="Type DELETE"
              className="mt-4 min-h-[46px] w-full rounded-xl border border-[#1A1714]/15 px-3.5 font-mono text-sm uppercase"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="min-h-[44px] rounded-xl border border-[#1A1714]/15 px-4 text-sm font-medium text-[#5A5348]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmText.trim().toUpperCase() !== "DELETE" || deleting}
                onClick={handleDeletePage}
                className="min-h-[44px] rounded-xl bg-[#A45A48] px-5 text-sm font-semibold text-[#1A1714] hover:bg-[#8F4A3B] disabled:opacity-40"
              >
                {deleting ? "Deleting..." : "Delete everything"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
