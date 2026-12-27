"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Gift,
  Heart,
  Plus,
  QrCode,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
  ExternalLink,
} from "lucide-react";
import { GOAL_TEMPLATES, IMAGE_PRESETS, type GoalTemplate } from "@/lib/templates";
import {
  buildUpiLink,
  isPastCalendarDate,
  isValidCalendarDate,
  isValidUpiId,
  todayCalendarDate,
} from "@/lib/format";
import {
  CURRENCIES,
  currencyInfo,
  formatMoney,
  isValidPaymentLink,
} from "@/lib/money";
import { TIMEZONES } from "@/lib/cultural";
import {
  CARD_TEMPLATE_STORAGE_KEY,
  isCardTemplateId,
  resolveCardTemplate,
} from "@/lib/card-templates";
import { ImagePicker } from "@/components/ImagePicker";
import { QrCodeImage } from "@/components/QrCodeCanvas";

interface DraftGoal {
  localId: string;
  title: string;
  description: string;
  type: "contribution" | "item" | "open";
  targetAmount: number | null;
  image: string | null;
  allowOverfund: boolean;
}

interface DraftReceived {
  localId: string;
  itemName: string;
  givenBy: string;
  note: string;
}

const STEPS = [
  { id: 1, label: "Your story" },
  { id: 2, label: "Your goals" },
  { id: 3, label: "How guests gift" },
  { id: 4, label: "Privacy" },
];

export function CoupleSetupWizard({ couplePhone }: { couplePhone: string }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Story
  const [partner1Name, setPartner1Name] = useState("");
  const [partner2Name, setPartner2Name] = useState("");
  const [weddingDate, setWeddingDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 6);
    return d.toISOString().slice(0, 10);
  });
  const [story, setStory] = useState(
    "Your blessings and presence at our wedding mean the world to us. If you’d like to give a gift with meaning, here are a few real dreams we’re building together."
  );
  const [coverImage, setCoverImage] = useState<string | null>("/images/couple-cover.jpg");

  // Step 2: Goals + optional already received
  const [goalsList, setGoalsList] = useState<DraftGoal[]>([
    {
      localId: "init-1",
      title: "Honeymoon in Bali",
      description:
        "Help us unwind after the wedding festivities with a peaceful week by the ocean and rice terraces.",
      type: "contribution",
      targetAmount: 150000,
      image: "/images/goal-honeymoon.jpg",
      allowOverfund: false,
    },
    {
      localId: "init-2",
      title: "Morning Espresso Machine",
      description:
        "A single physical gift for slow Sunday mornings and endless cups of coffee together.",
      type: "item",
      targetAmount: null,
      image: "/images/goal-coffee.jpg",
      allowOverfund: false,
    },
  ]);

  const [editingGoal, setEditingGoal] = useState<DraftGoal | null>(null);
  const [showGoalForm, setShowGoalForm] = useState(false);

  // Optional already received during setup
  const [receivedList, setReceivedList] = useState<DraftReceived[]>([]);
  const [newRecItem, setNewRecItem] = useState("");
  const [newRecBy, setNewRecBy] = useState("");

  // Step 1 (global basics) + Step 3 (payment rails, all optional)
  const [currency, setCurrency] = useState("INR");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [cardTemplateId, setCardTemplateId] = useState<string | null>(null);
  const [upiId, setUpiId] = useState("");
  const [upiQrImage, setUpiQrImage] = useState<string | null>(null);
  const [paymentLink, setPaymentLink] = useState("");
  const [bankDetails, setBankDetails] = useState("");
  const [showTestPayModal, setShowTestPayModal] = useState(false);
  const money = currencyInfo(currency);
  const fmt = (amount: number) => formatMoney(amount, currency);

  // Step 4: Privacy
  const [showNames, setShowNames] = useState(false);
  const [showAmounts, setShowAmounts] = useState(false);
  const [allowAnonymous, setAllowAnonymous] = useState(false);
  const [language, setLanguage] = useState<"en" | "hi">("en");

  // Draft persistence: a refresh mid-setup must not lose everything.
  // Stored locally only; the QR image (a large data URL) is excluded.
  const draftKey = `areone-setup-draft-v1:${couplePhone}`;
  const draftLoadedRef = useRef(false);

  useEffect(() => {
    // One-time restore after mount: reading localStorage during render
    // or in a lazy initializer would hydration-mismatch the server HTML.
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const raw = window.localStorage.getItem(draftKey);
      if (raw) {
        const d = JSON.parse(raw) as Record<string, unknown>;
        if (typeof d.step === "number" && d.step >= 1 && d.step <= 4) setStep(d.step);
        if (typeof d.partner1Name === "string") setPartner1Name(d.partner1Name);
        if (typeof d.partner2Name === "string") setPartner2Name(d.partner2Name);
        if (typeof d.weddingDate === "string" && d.weddingDate) setWeddingDate(d.weddingDate);
        if (typeof d.story === "string") setStory(d.story);
        if (typeof d.coverImage === "string" || d.coverImage === null) {
          setCoverImage(d.coverImage as string | null);
        }
        if (Array.isArray(d.goalsList) && d.goalsList.length > 0) {
          setGoalsList(d.goalsList as DraftGoal[]);
        }
        if (Array.isArray(d.receivedList)) setReceivedList(d.receivedList as DraftReceived[]);
        if (typeof d.upiId === "string") setUpiId(d.upiId);
        if (typeof d.currency === "string") setCurrency(d.currency);
        if (typeof d.timezone === "string") setTimezone(d.timezone);
        if (typeof d.paymentLink === "string") setPaymentLink(d.paymentLink);
        if (typeof d.bankDetails === "string") setBankDetails(d.bankDetails);
        if (isCardTemplateId(d.cardTemplateId)) setCardTemplateId(d.cardTemplateId);
        if (typeof d.showNames === "boolean") setShowNames(d.showNames);
        if (typeof d.showAmounts === "boolean") setShowAmounts(d.showAmounts);
        if (typeof d.allowAnonymous === "boolean") setAllowAnonymous(d.allowAnonymous);
        if (d.language === "en" || d.language === "hi") setLanguage(d.language);
      }
    } catch {
      // Corrupt/blocked storage: start fresh rather than crash setup.
    }
    // Gallery carry-through: a card chosen on /wedding-cards (query
    // param wins, then localStorage) becomes this wedding's card.
    try {
      const fromQuery = new URLSearchParams(window.location.search).get("template");
      const fromStorage = window.localStorage.getItem(CARD_TEMPLATE_STORAGE_KEY);
      const chosen = isCardTemplateId(fromQuery)
        ? fromQuery
        : isCardTemplateId(fromStorage)
          ? fromStorage
          : null;
      if (chosen) setCardTemplateId(chosen);
    } catch {
      // ignore
    }
    draftLoadedRef.current = true;
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [draftKey]);

  useEffect(() => {
    if (!draftLoadedRef.current) return;
    try {
      window.localStorage.setItem(
        draftKey,
        JSON.stringify({
          step,
          partner1Name,
          partner2Name,
          weddingDate,
          story,
          // Only persist lightweight cover references, not data URLs.
          coverImage:
            coverImage && coverImage.length < 500 ? coverImage : null,
          goalsList,
          receivedList,
          currency,
          timezone,
          cardTemplateId,
          upiId,
          paymentLink,
          bankDetails,
          showNames,
          showAmounts,
          allowAnonymous,
          language,
        })
      );
    } catch {
      // Storage full/blocked: setup still works without the draft.
    }
  }, [
    draftKey,
    step,
    partner1Name,
    partner2Name,
    weddingDate,
    story,
    coverImage,
    goalsList,
    receivedList,
    currency,
    timezone,
    cardTemplateId,
    upiId,
    paymentLink,
    bankDetails,
    showNames,
    showAmounts,
    allowAnonymous,
    language,
  ]);

  const coupleDisplayName =
    partner1Name.trim() && partner2Name.trim()
      ? `${partner1Name.trim()} & ${partner2Name.trim()}`
      : "Our Wedding";

  function openTemplateForm(tpl: GoalTemplate) {
    if (goalsList.length >= 8) {
      setError("You can add up to 8 goals.");
      return;
    }
    setError(null);
    setEditingGoal({
      localId: `goal-${crypto.randomUUID()}`,
      title: tpl.title,
      description: tpl.description,
      type: tpl.type,
      // Templates are INR-denominated; scale into the wedding currency.
      targetAmount:
        tpl.targetAmount === null
          ? null
          : Math.max(
              money.goalMin,
              Math.round((tpl.targetAmount * money.suggestedAmount) / 2100 / 10) * 10
            ),
      image: tpl.image || null,
      allowOverfund: false,
    });
    setShowGoalForm(true);
  }

  function saveEditingGoal() {
    if (!editingGoal) return;
    if (!editingGoal.title.trim()) {
      setError("Please enter a goal title.");
      return;
    }
    if (
      editingGoal.type === "contribution" &&
      (!editingGoal.targetAmount || editingGoal.targetAmount < money.goalMin)
    ) {
      setError(
        `Contribution goals need a target amount of at least ${fmt(money.goalMin)}.`
      );
      return;
    }
    setError(null);

    setGoalsList((prev) => {
      const exists = prev.some((g) => g.localId === editingGoal.localId);
      if (exists) {
        return prev.map((g) => (g.localId === editingGoal.localId ? editingGoal : g));
      }
      return [...prev, editingGoal];
    });
    setShowGoalForm(false);
    setEditingGoal(null);
  }

  function addReceivedItem() {
    if (!newRecItem.trim()) return;
    setReceivedList((prev) => [
      ...prev,
      {
        localId: `rec-${Date.now()}`,
        itemName: newRecItem.trim(),
        givenBy: newRecBy.trim() || "Family",
        note: "",
      },
    ]);
    setNewRecItem("");
    setNewRecBy("");
  }

  function validateStep(current: number): boolean {
    setError(null);
    if (current === 1) {
      if (!partner1Name.trim() || !partner2Name.trim()) {
        setError("Please enter both partners’ names.");
        return false;
      }
      if (!isValidCalendarDate(weddingDate)) {
        setError("Please pick a real wedding date.");
        return false;
      }
      if (isPastCalendarDate(weddingDate)) {
        setError("Your wedding date is in the past — please pick the upcoming date.");
        return false;
      }
      if (!story.trim() || story.length > 300) {
        setError("Please write a short story (up to 300 characters).");
        return false;
      }
    }
    if (current === 2) {
      if (goalsList.length < 1 || goalsList.length > 8) {
        setError("Please add between 1 and 8 goals.");
        return false;
      }
    }
    if (current === 3) {
      if (upiId.trim() && !isValidUpiId(upiId)) {
        setError("That UPI ID doesn't look right (for example, priyarohan@okhdfcbank) — fix it or leave it blank.");
        return false;
      }
      if (paymentLink.trim() && !isValidPaymentLink(paymentLink)) {
        setError("Please paste a full payment link starting with https:// (for example your PayPal.me link), or leave it blank.");
        return false;
      }
    }
    return true;
  }

  function nextStep() {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function prevStep() {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handlePublish() {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/weddings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partner1Name,
          partner2Name,
          weddingDate,
          story,
          coverImage,
          currency,
          timezone,
          cardTemplateId,
          upiId: upiId.trim() || null,
          upiQrImage: upiId.trim() ? upiQrImage : null,
          paymentLink: paymentLink.trim() || null,
          bankDetails: bankDetails.trim() || null,
          showNames,
          showAmounts,
          allowAnonymous,
          language,
          goals: goalsList.map((g) => ({
            title: g.title,
            description: g.description,
            type: g.type,
            targetAmount: g.type === "contribution" ? g.targetAmount : null,
            image: g.image,
            allowOverfund: g.allowOverfund,
          })),
          receivedGifts: receivedList.map((r) => ({
            itemName: r.itemName,
            givenBy: r.givenBy,
            note: r.note,
          })),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not create your page. Please check your details.");
        return;
      }

      try {
        window.localStorage.removeItem(draftKey);
        window.localStorage.removeItem(CARD_TEMPLATE_STORAGE_KEY);
      } catch {
        // ignore
      }
      router.push("/couple/dashboard?welcome=1");
      router.refresh();
    } catch {
      setError("Network error while creating your wedding page.");
    } finally {
      setSubmitting(false);
    }
  }

  const testPayLink = isValidUpiId(upiId)
    ? buildUpiLink({
        upiId,
        coupleName: coupleDisplayName,
        amount: 1,
        note: "Test ₹1 verification for AreOne",
      })
    : "";

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-16">
      {/* Header */}
      <header className="border-b border-[#E3D9C8] bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 fill-[#1A1714] text-[#1A1714]" />
            <span className="text-sm font-semibold text-[#1A1714]">
              AreOne Setup
            </span>
          </div>
          <span className="text-xs font-medium text-[#5A5348]">
            Signed in as {couplePhone}
          </span>
        </div>

        {/* 4-Step Progress Bar */}
        <div className="mx-auto max-w-3xl px-4 pb-4 sm:px-6">
          <div className="grid grid-cols-4 gap-2">
            {STEPS.map((s) => {
              const active = step === s.id;
              const done = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    if (s.id < step) setStep(s.id);
                  }}
                  className="text-left"
                >
                  <div
                    className={`h-1.5 rounded-full transition-all ${
                      done
                        ? "bg-[#2F6B3A]"
                        : active
                          ? "bg-[#1A1714]"
                          : "bg-[#E3D9C8]"
                    }`}
                  />
                  <p
                    className={`mt-1.5 truncate text-xs font-medium ${
                      active
                        ? "text-[#1A1714]"
                        : done
                          ? "text-[#2F6B3A]"
                          : "text-[#5A5348]"
                    }`}
                  >
                    {s.id}. {s.label}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-6 sm:px-6 sm:pt-8">
        {error && (
          <div className="mb-5 rounded-2xl border border-[#5C0A1E]/30 bg-[#5C0A1E]/5 px-4 py-3 text-sm font-medium text-[#5C0A1E]">
            {error}
          </div>
        )}

        {/* STEP 1: YOUR STORY */}
        {step === 1 && (
          <section className="space-y-6 rounded-3xl border border-[#E3D9C8] bg-white p-6 shadow-sm sm:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1A1714]">
                Step 1 of 4
              </p>
              <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#1A1714] sm:text-4xl">
                Tell guests your story
              </h1>
              <p className="mt-1 text-sm text-[#5A5348]">
                Warm, simple, and personal — just like a handwritten note on your invitation.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#1A1714]">
                  Partner 1 name
                </label>
                <input
                  type="text"
                  value={partner1Name}
                  onChange={(e) => setPartner1Name(e.target.value)}
                  placeholder="e.g., Priya"
                  maxLength={60}
                  className="min-h-[48px] w-full rounded-2xl border border-[#E3D9C8] bg-white px-4 text-base text-[#1A1714] focus:border-[#1A1714] focus:outline-none focus:ring-2 focus:ring-[#1A1714]/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#1A1714]">
                  Partner 2 name
                </label>
                <input
                  type="text"
                  value={partner2Name}
                  onChange={(e) => setPartner2Name(e.target.value)}
                  placeholder="e.g., Rohan"
                  maxLength={60}
                  className="min-h-[48px] w-full rounded-2xl border border-[#E3D9C8] bg-white px-4 text-base text-[#1A1714] focus:border-[#1A1714] focus:outline-none focus:ring-2 focus:ring-[#1A1714]/20"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1A1714]">
                Wedding date
              </label>
              <input
                type="date"
                min={todayCalendarDate()}
                value={weddingDate}
                onChange={(e) => setWeddingDate(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-[#E3D9C8] bg-white px-4 text-base text-[#1A1714] focus:border-[#1A1714] focus:outline-none focus:ring-2 focus:ring-[#1A1714]/20 sm:w-64"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="setup-currency" className="block text-sm font-medium text-[#1A1714]">
                  Gift currency
                </label>
                <select
                  id="setup-currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="min-h-[48px] w-full rounded-2xl border border-[#E3D9C8] bg-white px-4 text-base text-[#1A1714] focus:border-[#1A1714] focus:outline-none focus:ring-2 focus:ring-[#1A1714]/20"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name} ({c.symbol})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-[#5A5348]">
                  Every goal and gift amount will show in {currency}, like {fmt(money.suggestedAmount)}.
                </p>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="setup-timezone" className="block text-sm font-medium text-[#1A1714]">
                  Wedding timezone
                </label>
                <select
                  id="setup-timezone"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="min-h-[48px] w-full rounded-2xl border border-[#E3D9C8] bg-white px-4 text-base text-[#1A1714] focus:border-[#1A1714] focus:outline-none focus:ring-2 focus:ring-[#1A1714]/20"
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-[#5A5348]">
                  Event times and the countdown use this timezone, wherever guests open the link.
                </p>
              </div>
            </div>

            {cardTemplateId && (
              <p className="rounded-2xl border border-[#E3D9C8] bg-[#FAF7F2] px-4 py-3 text-sm text-[#5A5348]">
                Invitation card:{" "}
                <strong className="text-[#1A1714]">
                  {resolveCardTemplate(cardTemplateId).name}
                </strong>{" "}
                — carried over from the gallery. You can change it anytime from your dashboard.
              </p>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-[#1A1714]">
                  Short story for your guests
                </label>
                <span
                  className={`text-xs font-medium ${
                    story.length > 300 ? "text-[#1A1714]" : "text-[#5A5348]"
                  }`}
                >
                  {story.length}/300
                </span>
              </div>
              <textarea
                rows={4}
                maxLength={300}
                value={story}
                onChange={(e) => setStory(e.target.value)}
                placeholder="Share a warm note about the life you’re building together..."
                className="w-full rounded-2xl border border-[#E3D9C8] bg-white px-4 py-3 text-base text-[#1A1714] focus:border-[#1A1714] focus:outline-none focus:ring-2 focus:ring-[#1A1714]/20"
              />
            </div>

            <ImagePicker
              label="Cover photo"
              value={coverImage}
              onChange={setCoverImage}
              presets={IMAGE_PRESETS}
              helperText="Landscape photo works best"
            />
          </section>
        )}

        {/* STEP 2: YOUR GOALS */}
        {step === 2 && (
          <section className="space-y-6">
            <div className="rounded-3xl border border-[#E3D9C8] bg-white p-6 shadow-sm sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1A1714]">
                Step 2 of 4
              </p>
              <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#1A1714] sm:text-4xl">
                Add what you’re dreaming of
              </h1>
              <p className="mt-1 text-sm text-[#5A5348]">
                Add 1 to 8 goals ({goalsList.length}/8 added). Mix shared contribution goals,
                single items, or open blessings.
              </p>

              {/* Suggested Template Chips */}
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5A5348]">
                  Tap a template to add quickly
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {GOAL_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.key}
                      type="button"
                      disabled={goalsList.length >= 8}
                      onClick={() => openTemplateForm(tpl)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E3D9C8] bg-[#FAF7F2] px-3.5 text-sm font-medium text-[#1A1714] transition hover:border-[#1A1714] hover:bg-[#1A1714]/5 disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5 text-[#1A1714]" />
                      {tpl.chipLabel}
                    </button>
                  ))}
                </div>
              </div>

              {/* Add/Edit Goal Inline Drawer */}
              {showGoalForm && editingGoal && (
                <div className="mt-6 space-y-4 rounded-2xl border-2 border-[#1A1714]/30 bg-[#FAF7F2] p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-[#1A1714]">
                      Goal details
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setShowGoalForm(false);
                        setEditingGoal(null);
                      }}
                      className="text-[#5A5348] hover:text-[#1A1714]"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {(
                      [
                        {
                          value: "contribution",
                          title: "Contribution goal",
                          desc: "Target amount & progress bar",
                        },
                        {
                          value: "item",
                          title: "Item goal",
                          desc: "Single gift claimed once",
                        },
                        {
                          value: "open",
                          title: "Open goal",
                          desc: "No target, any amount",
                        },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setEditingGoal({
                            ...editingGoal,
                            type: opt.value,
                            targetAmount:
                              opt.value === "contribution"
                                ? editingGoal.targetAmount ?? money.suggestedAmount * 25
                                : null,
                          })
                        }
                        className={`rounded-2xl border p-3 text-left transition ${
                          editingGoal.type === opt.value
                            ? "border-[#1A1714] bg-white ring-2 ring-[#1A1714]/20"
                            : "border-[#E3D9C8] bg-white/70 hover:border-[#1A1714]/40"
                        }`}
                      >
                        <p className="text-sm font-semibold text-[#1A1714]">
                          {opt.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5A5348]">{opt.desc}</p>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-[#1A1714]">
                      Goal title
                    </label>
                    <input
                      type="text"
                      value={editingGoal.title}
                      onChange={(e) =>
                        setEditingGoal({ ...editingGoal, title: e.target.value })
                      }
                      placeholder="e.g., Honeymoon in Bali"
                      maxLength={100}
                      className="min-h-[46px] w-full rounded-xl border border-[#E3D9C8] bg-white px-3.5 text-sm text-[#1A1714]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-[#1A1714]">
                      Short description
                    </label>
                    <textarea
                      rows={2}
                      value={editingGoal.description}
                      onChange={(e) =>
                        setEditingGoal({
                          ...editingGoal,
                          description: e.target.value,
                        })
                      }
                      placeholder="Share why this goal matters to you..."
                      maxLength={260}
                      className="w-full rounded-xl border border-[#E3D9C8] bg-white px-3.5 py-2.5 text-sm text-[#1A1714]"
                    />
                  </div>

                  {editingGoal.type === "contribution" && (
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-[#1A1714]">
                        Target amount ({money.symbol})
                      </label>
                      <input
                        type="number"
                        min={money.goalMin}
                        max={money.goalMax}
                        step={money.goalMin}
                        value={editingGoal.targetAmount ?? ""}
                        onChange={(e) =>
                          setEditingGoal({
                            ...editingGoal,
                            targetAmount: e.target.value
                              ? Number(e.target.value)
                              : null,
                          })
                        }
                        placeholder={String(money.suggestedAmount * 50)}
                        className="min-h-[46px] w-full rounded-xl border border-[#E3D9C8] bg-white px-3.5 text-sm font-semibold tabular-nums text-[#1A1714] sm:w-56"
                      />
                    </div>
                  )}

                  <ImagePicker
                    label="Optional goal photo"
                    value={editingGoal.image}
                    onChange={(img) =>
                      setEditingGoal({ ...editingGoal, image: img })
                    }
                    presets={IMAGE_PRESETS}
                    aspectClass="aspect-[16/9] max-h-44"
                  />

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowGoalForm(false);
                        setEditingGoal(null);
                      }}
                      className="min-h-[44px] rounded-xl border border-[#E3D9C8] bg-white px-4 text-sm font-medium text-[#5A5348]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={saveEditingGoal}
                      className="min-h-[44px] rounded-xl bg-[#1A1714] px-5 text-sm font-semibold text-white hover:bg-[#1A1714]"
                    >
                      Save goal
                    </button>
                  </div>
                </div>
              )}

              {/* Current Goals List */}
              <div className="mt-6 space-y-3">
                {goalsList.map((goal) => (
                  <div
                    key={goal.localId}
                    className="flex items-start gap-3.5 rounded-2xl border border-[#E3D9C8] bg-[#FAF7F2] p-3.5"
                  >
                    {goal.image ? (
                      <img
                        src={goal.image}
                        alt={goal.title}
                        className="h-16 w-20 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-[#F0E8DC] text-[#5A5348]">
                        <Sparkles className="h-5 w-5" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-[#1A1714]">{goal.title}</h3>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-[#5A5348]">
                          {goal.type}
                        </span>
                        {goal.type === "contribution" && goal.targetAmount && (
                          <span className="text-xs font-semibold tabular-nums text-[#1A1714]">
                            Target {fmt(goal.targetAmount)}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-[#5A5348]">
                        {goal.description}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGoal(goal);
                          setShowGoalForm(true);
                        }}
                        className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#5A5348] hover:bg-white hover:text-[#1A1714]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setGoalsList((prev) =>
                            prev.filter((g) => g.localId !== goal.localId)
                          )
                        }
                        aria-label="Remove goal"
                        className="rounded-lg p-1.5 text-[#5A5348] hover:bg-white hover:text-[#1A1714]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Optional: Gifts already received */}
            <div className="rounded-3xl border border-[#E3D9C8] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <Gift className="h-5 w-5 text-[#1A1714]" />
                <h2 className="text-base font-semibold text-[#1A1714]">
                  Already received any gifts? (Optional)
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#5A5348]">
                List items like a mixer or silver set so guests avoid buying duplicates. You can always add more later.
              </p>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={newRecItem}
                  onChange={(e) => setNewRecItem(e.target.value)}
                  placeholder="Item (e.g., Mixer grinder)"
                  className="min-h-[44px] flex-1 rounded-xl border border-[#E3D9C8] bg-white px-3.5 text-sm"
                />
                <input
                  type="text"
                  value={newRecBy}
                  onChange={(e) => setNewRecBy(e.target.value)}
                  placeholder="Given by (e.g., Mausi)"
                  className="min-h-[44px] flex-1 rounded-xl border border-[#E3D9C8] bg-white px-3.5 text-sm"
                />
                <button
                  type="button"
                  onClick={addReceivedItem}
                  className="min-h-[44px] rounded-xl border border-[#1A1714] px-4 text-sm font-semibold text-[#1A1714] hover:bg-[#1A1714]/5"
                >
                  Add
                </button>
              </div>

              {receivedList.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {receivedList.map((r) => (
                    <li
                      key={r.localId}
                      className="flex items-center justify-between rounded-xl bg-[#FAF7F2] px-3.5 py-2 text-sm"
                    >
                      <span>
                        <strong className="text-[#1A1714]">{r.itemName}</strong>{" "}
                        <span className="text-xs text-[#5A5348]">
                          · from {r.givenBy}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setReceivedList((prev) =>
                            prev.filter((item) => item.localId !== r.localId)
                          )
                        }
                        className="text-xs text-[#5A5348] hover:text-[#1A1714]"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {/* STEP 3: HOW GUESTS CAN GIFT (UPI) */}
        {step === 3 && (
          <section className="space-y-6 rounded-3xl border border-[#E3D9C8] bg-white p-6 shadow-sm sm:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1A1714]">
                Step 3 of 4
              </p>
              <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#1A1714] sm:text-4xl">
                How guests can gift directly to you
              </h1>
              <p className="mt-1 text-sm text-[#5A5348]">
                AreOne never touches or holds money. Add whichever ways guests can pay you directly — UPI in India, a PayPal/payment link or bank details anywhere else. All are optional, and guests only see them after tapping “I’d love to gift this.” With none, guests can still gift in person.
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="setup-upi"
                className="block text-sm font-medium text-[#1A1714]"
              >
                Your UPI ID <span className="font-normal text-[#5A5348]">(optional — India)</span>
              </label>
              <input
                id="setup-upi"
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="name@okhdfcbank or 9876543210@ybl"
                className="min-h-[50px] w-full rounded-2xl border border-[#E3D9C8] bg-white px-4 font-mono text-base text-[#1A1714] focus:border-[#1A1714] focus:outline-none focus:ring-2 focus:ring-[#1A1714]/20"
              />
              <p className="text-xs text-[#5A5348]">
                Format: <code className="font-mono">yourname@bank</code> (works with GPay, PhonePe, Paytm, BHIM, or any bank UPI).
              </p>
            </div>

            {isValidUpiId(upiId) && (
              <div className="flex flex-col items-center gap-4 rounded-2xl border border-[#E3D9C8] bg-[#FAF7F2] p-5 sm:flex-row">
                {upiQrImage ? (
                  <img
                    src={upiQrImage}
                    alt="Uploaded UPI QR"
                    className="h-36 w-36 rounded-xl border border-[#E3D9C8] bg-white object-contain p-1.5"
                  />
                ) : (
                  <QrCodeImage
                    value={buildUpiLink({
                      upiId,
                      coupleName: coupleDisplayName,
                      note: "Wedding shagun",
                    })}
                    size={144}
                    alt="Auto-generated UPI QR preview"
                  />
                )}
                <div className="space-y-2 text-center sm:text-left">
                  <p className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F5EE] px-3 py-1 text-xs font-semibold text-[#2F6B3A]">
                    <Check className="h-3.5 w-3.5" />
                    QR ready automatically
                  </p>
                  <p className="text-sm text-[#5A5348]">
                    We automatically generate a UPI QR code from your UPI ID, or you can upload your bank’s QR below.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowTestPayModal(true)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#1A1714] bg-white px-4 text-sm font-semibold text-[#1A1714] hover:bg-[#1A1714]/5"
                  >
                    <QrCode className="h-4 w-4" />
                    Test: Pay ₹1 to yourself
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="setup-payment-link" className="block text-sm font-medium text-[#1A1714]">
                PayPal / payment link <span className="font-normal text-[#5A5348]">(optional)</span>
              </label>
              <input
                id="setup-payment-link"
                type="url"
                value={paymentLink}
                onChange={(e) => setPaymentLink(e.target.value)}
                placeholder="https://paypal.me/yourname"
                className="min-h-[50px] w-full rounded-2xl border border-[#E3D9C8] bg-white px-4 font-mono text-base text-[#1A1714] focus:border-[#1A1714] focus:outline-none focus:ring-2 focus:ring-[#1A1714]/20"
              />
              <p className="text-xs text-[#5A5348]">
                Your PayPal.me, Venmo, Wise or other payment page. Guests open it in a new tab and send {currency} directly to you.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="setup-bank-details" className="block text-sm font-medium text-[#1A1714]">
                Bank details <span className="font-normal text-[#5A5348]">(optional)</span>
              </label>
              <textarea
                id="setup-bank-details"
                rows={3}
                maxLength={1000}
                value={bankDetails}
                onChange={(e) => setBankDetails(e.target.value)}
                placeholder={"Account name: …\nIBAN / account number: …\nBank & branch / SWIFT: …"}
                className="w-full rounded-2xl border border-[#E3D9C8] bg-white px-4 py-3 font-mono text-sm text-[#1A1714] focus:border-[#1A1714] focus:outline-none focus:ring-2 focus:ring-[#1A1714]/20"
              />
              <p className="text-xs text-[#5A5348]">
                Shown only to a guest who chooses bank transfer, after they claim a gift.
              </p>
            </div>

            <ImagePicker
              label="Optional: Upload your own UPI QR screenshot"
              value={upiQrImage}
              onChange={setUpiQrImage}
              maxWidth={560}
              helperText="Leave empty to use our crisp auto-generated UPI QR"
              aspectClass="aspect-square max-w-[200px]"
            />
          </section>
        )}

        {/* STEP 4: PRIVACY */}
        {step === 4 && (
          <section className="space-y-6 rounded-3xl border border-[#E3D9C8] bg-white p-6 shadow-sm sm:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1A1714]">
                Step 4 of 4
              </p>
              <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#1A1714] sm:text-4xl">
                Set your guest privacy
              </h1>
              <p className="mt-1 text-sm text-[#5A5348]">
                Everything is private by default. You’ll always see every guest’s name, amount, and personal note on your private dashboard.
              </p>
            </div>

            <div className="space-y-4">
              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#E3D9C8] bg-[#FAF7F2] p-4">
                <div>
                  <p className="text-base font-semibold text-[#1A1714]">
                    Let guests see who else has gifted
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5A5348]">
                    Off by default. When off, no guest names appear on your public page or “Already with us” list.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={showNames}
                  onChange={(e) => setShowNames(e.target.checked)}
                  className="mt-1 h-5 w-5 accent-[#1A1714]"
                />
              </label>

              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#E3D9C8] bg-[#FAF7F2] p-4">
                <div>
                  <p className="text-base font-semibold text-[#1A1714]">
                    Show amounts to other guests
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5A5348]">
                    Off by default. When off, individual shagun amounts stay private between each guest and you.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={showAmounts}
                  onChange={(e) => setShowAmounts(e.target.checked)}
                  className="mt-1 h-5 w-5 accent-[#1A1714]"
                />
              </label>

              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#E3D9C8] bg-[#FAF7F2] p-4">
                <div>
                  <p className="text-base font-semibold text-[#1A1714]">
                    Allow guests to gift without entering a name
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5A5348]">
                    Optional. Keep off if you always want to know who to thank personally.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={allowAnonymous}
                  onChange={(e) => setAllowAnonymous(e.target.checked)}
                  className="mt-1 h-5 w-5 accent-[#1A1714]"
                />
              </label>
            </div>

            <div className="space-y-2 pt-2">
              <p className="text-sm font-medium text-[#1A1714]">
                Default language for your guest page
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`min-h-[44px] flex-1 rounded-xl border text-sm font-semibold transition ${
                    language === "en"
                      ? "border-[#1A1714] bg-[#1A1714] text-white"
                      : "border-[#E3D9C8] bg-white text-[#1A1714]"
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("hi")}
                  className={`min-h-[44px] flex-1 rounded-xl border text-sm font-semibold transition ${
                    language === "hi"
                      ? "border-[#1A1714] bg-[#1A1714] text-white"
                      : "border-[#E3D9C8] bg-white text-[#1A1714]"
                  }`}
                >
                  हिंदी (Hindi)
                </button>
              </div>
              <p className="text-xs text-[#5A5348]">
                Guests can always switch between English and Hindi with one tap.
              </p>
            </div>

            <div className="flex items-start gap-3 rounded-2xl bg-[#E9F5EE] p-4 text-xs text-[#1E4D38]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2F6B3A]" />
              <p>
                Personal messages from guests are <strong>never</strong> shown publicly — they always stay private on your dashboard.
              </p>
            </div>
          </section>
        )}

        {/* Navigation Controls */}
        <div className="mt-6 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={prevStep}
              className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl border border-[#E3D9C8] bg-white px-5 text-sm font-semibold text-[#1A1714] hover:bg-[#EFE8DC]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl bg-[#1A1714] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1A1714]"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handlePublish}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-[#1A1714] px-7 text-base font-semibold text-white shadow-sm transition hover:bg-[#5C0A1E] disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {submitting ? "Creating your page..." : "Create our wedding page"}
            </button>
          )}
        </div>
      </main>

      {/* Test Pay ₹1 Modal */}
      {showTestPayModal && testPayLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl font-semibold text-[#1A1714]">
                Pay ₹1 to yourself
              </h3>
              <button
                type="button"
                onClick={() => setShowTestPayModal(false)}
                className="rounded-full p-1.5 text-[#5A5348] hover:bg-[#EFE8DC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1.5 text-sm text-[#5A5348]">
              Scan with any UPI app or tap below on your phone to confirm{" "}
              <strong className="font-mono text-[#1A1714]">{upiId}</strong> works before sharing!
            </p>
            <div className="mt-4 flex justify-center">
              <QrCodeImage value={testPayLink} size={200} alt="Test ₹1 UPI QR" />
            </div>
            <div className="mt-5 flex flex-col gap-2">
              <a
                href={testPayLink}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#1A1714] px-4 text-sm font-semibold text-white hover:bg-[#1A1714]"
              >
                Open UPI app (₹1)
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => setShowTestPayModal(false)}
                className="min-h-[44px] rounded-xl border border-[#E3D9C8] text-sm font-medium text-[#5A5348]"
              >
                Looks good!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
