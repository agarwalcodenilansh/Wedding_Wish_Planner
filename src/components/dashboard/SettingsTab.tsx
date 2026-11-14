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
  const [upiId, setUpiId] = useState(wedding.upiId);
  const [upiQrImage, setUpiQrImage] = useState<string | null>(wedding.upiQrImage);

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
    if (!isValidUpiId(upiId)) {
      setError("Please enter a valid UPI ID (e.g., name@okhdfcbank).");
      return;
    }
    await patchWedding(
      {
        partner1Name,
        partner2Name,
        weddingDate,
        story,
        coverImage,
        upiId,
        upiQrImage,
      },
      "Wedding page & UPI details saved.",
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
        note: "Test ₹1 verification for Wedding Goals",
      })
    : "";

  return (
    <div className="space-y-6">
      {savedBanner && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#A9BC96]/30 bg-[#A9BC96]/12 px-4 py-3 text-sm font-medium text-[#A9BC96]">
          <Check className="h-4 w-4 text-[#A9BC96]" />
          <span>{savedBanner}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-[#85866B]/30 bg-[#85866B]/15 px-4 py-3 text-sm font-medium text-[#CFD0B8]">
          {error}
        </div>
      )}

      {/* Share Toolkit */}
      <section className="rounded-3xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-5 sm:p-7">
        <h2 className="font-editorial text-2xl font-semibold text-[#FAF7F0]">
          Share your wedding page
        </h2>
        <div className="mt-4">
          <ShareToolkit wedding={wedding} />
        </div>
      </section>

      {/* Privacy & Page Controls */}
      <section className="space-y-4 rounded-3xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-5 sm:p-7">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#A9BC96]" />
          <h2 className="font-editorial text-2xl font-semibold text-[#FAF7F0]">
            Guest privacy & page status
          </h2>
        </div>
        <p className="text-sm text-[#EEE7DA]/70">
          Changes apply instantly to your live guest page. Personal messages from guests are always kept private.
        </p>

        <div className="space-y-3 pt-1">
          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-4">
            <div>
              <p className="text-sm font-semibold text-[#FAF7F0]">
                Let guests see who else has gifted
              </p>
              <p className="mt-0.5 text-xs text-[#EEE7DA]/70">
                Shows contributor names on goals and giver names on the “Already with us” list. Default: OFF.
              </p>
            </div>
            <input
              type="checkbox"
              disabled={savingPrivacy}
              checked={showNames}
              onChange={(e) => toggleSetting("showNames", e.target.checked)}
              className="mt-1 h-5 w-5 accent-[#85866B]"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-4">
            <div>
              <p className="text-sm font-semibold text-[#FAF7F0]">
                Show amounts to other guests
              </p>
              <p className="mt-0.5 text-xs text-[#EEE7DA]/70">
                Shows individual gift amounts next to contributions. Progress bars always show total progress. Default: OFF.
              </p>
            </div>
            <input
              type="checkbox"
              disabled={savingPrivacy}
              checked={showAmounts}
              onChange={(e) => toggleSetting("showAmounts", e.target.checked)}
              className="mt-1 h-5 w-5 accent-[#85866B]"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-4">
            <div>
              <p className="text-sm font-semibold text-[#FAF7F0]">
                Allow guests to gift without entering a name
              </p>
              <p className="mt-0.5 text-xs text-[#EEE7DA]/70">
                Makes the name field optional on the guest claim form.
              </p>
            </div>
            <input
              type="checkbox"
              disabled={savingPrivacy}
              checked={allowAnonymous}
              onChange={(e) => toggleSetting("allowAnonymous", e.target.checked)}
              className="mt-1 h-5 w-5 accent-[#85866B]"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#D9B98A]/35 bg-[#D9B98A]/10 p-4">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-[#D9B98A]">
                <PauseCircle className="h-4 w-4 text-[#D9B98A]" />
                Pause gifting on your page
              </p>
              <p className="mt-0.5 text-xs text-[#D9B98A]">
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

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-4">
            <div>
              <p className="text-sm font-semibold text-[#FAF7F0]">
                Default guest page language
              </p>
              <p className="text-xs text-[#EEE7DA]/70">
                Guests can always switch between English and Hindi themselves.
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-[#FAF7F0]/15 bg-[#FAF7F0]/[0.05] p-1">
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
                      ? "bg-[#85866B] text-white"
                      : "text-[#EEE7DA]/70"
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
        className="space-y-5 rounded-3xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-5 sm:p-7"
      >
        <h2 className="font-editorial text-2xl font-semibold text-[#FAF7F0]">
          Page details & UPI account
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#FAF7F0]">
              Partner 1 name
            </label>
            <input
              type="text"
              value={partner1Name}
              onChange={(e) => setPartner1Name(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#FAF7F0]/15 px-3.5 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#FAF7F0]">
              Partner 2 name
            </label>
            <input
              type="text"
              value={partner2Name}
              onChange={(e) => setPartner2Name(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#FAF7F0]/15 px-3.5 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-[#FAF7F0]">
            Wedding date
          </label>
          <input
            type="date"
            value={weddingDate}
            onChange={(e) => setWeddingDate(e.target.value)}
            className="min-h-[46px] w-full rounded-xl border border-[#FAF7F0]/15 px-3.5 text-sm sm:w-64"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <label className="font-semibold text-[#FAF7F0]">Short story</label>
            <span className="text-[#EEE7DA]/55">{story.length}/300</span>
          </div>
          <textarea
            rows={3}
            maxLength={300}
            value={story}
            onChange={(e) => setStory(e.target.value)}
            className="w-full rounded-xl border border-[#FAF7F0]/15 px-3.5 py-2.5 text-sm"
          />
        </div>

        <ImagePicker
          label="Cover photo"
          theme="dark"
          value={coverImage}
          onChange={setCoverImage}
          presets={IMAGE_PRESETS}
        />

        <div className="border-t border-[#FAF7F0]/10 pt-5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#FAF7F0]">
              Your UPI ID (shown to guests only after claiming a goal)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="name@okhdfcbank"
                className="min-h-[46px] flex-1 rounded-xl border border-[#FAF7F0]/15 px-3.5 font-mono text-sm"
              />
              {isValidUpiId(upiId) && (
                <button
                  type="button"
                  onClick={() => setShowTestUpi(true)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#85866B] px-4 text-xs font-semibold text-[#B7A991] hover:bg-[#85866B]/5"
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

        <button
          type="submit"
          disabled={savingDetails}
          className="min-h-[48px] rounded-2xl bg-[#85866B] px-6 text-sm font-semibold text-white hover:bg-[#696B55] disabled:opacity-50"
        >
          {savingDetails ? "Saving changes..." : "Save page & UPI details"}
        </button>
      </form>

      {/* Danger Zone: Permanently Delete Page */}
      <section className="rounded-3xl border border-[#85866B]/25 bg-[#E3A08F]/10 p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[#CFD0B8]">
              Delete wedding page & all data
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#E3A08F]">
              Permanently deletes your wedding page, goals, guest claims, and received gifts list. This cannot be undone.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDeleteConfirmText("");
              setShowDeleteModal(true);
            }}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#85866B] bg-[#FAF7F0]/[0.05] px-4 text-xs font-semibold text-[#B7A991] hover:bg-[#85866B] hover:text-white"
          >
            <Trash2 className="h-4 w-4" />
            Delete page
          </button>
        </div>
      </section>

      {/* Test Pay ₹1 Modal */}
      {showTestUpi && testPayLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-[#FAF7F0]/[0.05] p-6 text-center shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl font-semibold text-[#FAF7F0]">
                Pay ₹1 to yourself
              </h3>
              <button
                type="button"
                onClick={() => setShowTestUpi(false)}
                className="rounded-full p-1.5 text-[#EEE7DA]/55 hover:bg-[#FAF7F0]/[0.1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1.5 text-xs text-[#EEE7DA]/70">
              Verify that <strong className="font-mono text-[#FAF7F0]">{upiId}</strong>{" "}
              reaches your bank account cleanly.
            </p>
            <div className="mt-4 flex justify-center">
              <QrCodeImage value={testPayLink} size={200} alt="Test ₹1 QR" />
            </div>
            <div className="mt-5 flex flex-col gap-2">
              <a
                href={testPayLink}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#85866B] text-sm font-semibold text-white"
              >
                Open UPI app (₹1)
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => setShowTestUpi(false)}
                className="min-h-[42px] rounded-xl border border-[#FAF7F0]/12 text-xs font-semibold text-[#EEE7DA]/70"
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
          <div className="w-full max-w-md rounded-3xl border border-[#FAF7F0]/12 bg-[#1B1815] p-6 shadow-2xl">
            <h3 className="font-editorial text-2xl font-semibold text-[#E3A08F]">
              Permanently delete your wedding page?
            </h3>
            <p className="mt-2 text-sm text-[#EEE7DA]/70">
              All goals, guest claims, personal notes, and received gifts will be permanently removed. Type{" "}
              <strong className="font-mono text-[#FAF7F0]">DELETE</strong> below to confirm.
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="Type DELETE"
              className="mt-4 min-h-[46px] w-full rounded-xl border border-[#FAF7F0]/15 px-3.5 font-mono text-sm uppercase"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="min-h-[44px] rounded-xl border border-[#FAF7F0]/15 px-4 text-sm font-medium text-[#EEE7DA]/70"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmText.trim().toUpperCase() !== "DELETE" || deleting}
                onClick={handleDeletePage}
                className="min-h-[44px] rounded-xl bg-[#A45A48] px-5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#8F4A3B] disabled:opacity-40"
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
