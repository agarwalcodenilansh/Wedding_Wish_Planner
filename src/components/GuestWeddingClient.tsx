"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Disc3,
  Gift,
  Heart,
  MapPin,
  Music,
  PauseCircle,
  Plus,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
  X,
} from "lucide-react";
import { GUEST_COPY, LOCALE_STORAGE_KEY, resolveLocale, type SupportedLang } from "@/lib/i18n";
import { formatTime12h, formatWeddingDate } from "@/lib/format";
import { formatMoney, type PaymentMethod } from "@/lib/money";
import { timezoneAbbreviation, timezoneLabel, zonedMidnightUtc } from "@/lib/cultural";
import { resolveCardTemplate } from "@/lib/card-templates";
import { InvitationCardPreview } from "@/components/InvitationCardPreview";
import { GuestClaimSheet, type PublicGoal } from "@/components/GuestClaimSheet";
import {
  DinnerSettingIcon,
  DiscoBallPartyIcon,
  LocationArrivalIcon,
  MusicNoteIllustration,
  ToastGlassesIcon,
  VenueChapelIcon,
} from "@/components/WeddingIcons";

export interface PublicWeddingPayload {
  wedding: {
    slug: string;
    partner1Name: string;
    partner2Name: string;
    weddingDate: string;
    story: string;
    coverImage: string | null;
    photos?: string[];
    showNames: boolean;
    showAmounts: boolean;
    allowAnonymous: boolean;
    isPaused: boolean;
    language: string;
    hashtag?: string | null;
    venueName?: string | null;
    venueAddress?: string | null;
    spotifyUrl?: string | null;
    driveUrl?: string | null;
    showPlaylist: boolean;
    cardTemplateId?: string | null;
    currency?: string;
    timezone?: string;
    paymentMethods?: PaymentMethod[];
    isDemo?: boolean;
  };
  goals: PublicGoal[];
  receivedGifts: Array<{
    id: string;
    itemName: string;
    givenBy: string | null;
  }>;
  events?: Array<{
    id: string;
    time: string;
    title: string;
    location: string | null;
    eventDate?: string | null;
    venueAddress?: string | null;
    mapUrl?: string | null;
    dressCode?: string | null;
    description: string | null;
    icon: string;
    sortOrder: number;
  }>;
  songs?: Array<{
    id: string;
    title: string;
    artist: string;
    requestedBy: string | null;
    votes: number;
  }>;
}

export function GuestWeddingClient({
  initialData,
  isPreview = false,
}: {
  initialData: PublicWeddingPayload;
  isPreview?: boolean;
}) {
  const [data, setData] = useState<PublicWeddingPayload>(initialData);
  const [lang, setLangState] = useState<SupportedLang>(
    resolveLocale(initialData.wedding.language)
  );
  const setLang = (next: SupportedLang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // storage blocked: toggle still works for this visit
    }
  };
  // A guest's own earlier choice wins over the wedding default.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === "en" || saved === "hi") setLangState(saved);
    } catch {
      // ignore
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);
  const [selectedGoal, setSelectedGoal] = useState<PublicGoal | null>(null);

  // Hashtag copied state
  const [copiedHashtag, setCopiedHashtag] = useState(false);

  // Add song modal
  const [showAddSongModal, setShowAddSongModal] = useState(false);
  const [songTitle, setSongTitle] = useState("");
  const [songArtist, setSongArtist] = useState("");
  const [songGuestName, setSongGuestName] = useState("");
  const [submittingSong, setSubmittingSong] = useState(false);
  const [songSuccess, setSongSuccess] = useState(false);

  // Event detail modal / view details
  const [viewingEvent, setViewingEvent] = useState<{
    time: string;
    title: string;
    location: string | null;
    eventDate?: string | null;
    venueAddress?: string | null;
    mapUrl?: string | null;
    dressCode?: string | null;
    description: string | null;
  } | null>(null);

  // Live countdown ticker
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const { wedding, goals, receivedGifts, events = [], songs = [] } = data;
  const t = GUEST_COPY[lang];
  const coupleName = `${wedding.partner1Name} & ${wedding.partner2Name}`;
  const weddingHashtag = wedding.hashtag || `${wedding.partner1Name}And${wedding.partner2Name}`;
  const coverPhoto =
    wedding.coverImage || wedding.photos?.[0] || "/images/collage/couple-close.jpg";
  const galleryPhotos = (wedding.photos?.length ? wedding.photos : [coverPhoto]).filter(
    (photo) => photo !== coverPhoto
  );
  const secondPhoto = galleryPhotos[0] ?? coverPhoto;
  const thirdPhoto = galleryPhotos[1] ?? secondPhoto;
  const extraPhotos = galleryPhotos.slice(2, 5);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    function calculateCountdown() {
      // Count down to the wedding day in the wedding's own timezone,
      // not the guest's browser timezone.
      const target =
        zonedMidnightUtc(wedding.weddingDate, wedding.timezone ?? "Asia/Kolkata") ??
        new Date(wedding.weddingDate).getTime();
      const now = new Date().getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    }

    calculateCountdown();
    const interval = setInterval(calculateCountdown, 1000);
    return () => clearInterval(interval);
  }, [wedding.weddingDate, wedding.timezone]);

  const refreshPageData = useCallback(async () => {
    try {
      const res = await fetch(`/api/w/${encodeURIComponent(wedding.slug)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const fresh = (await res.json()) as PublicWeddingPayload;
        setData(fresh);
      }
    } catch {
      // Retain state
    }
  }, [wedding.slug]);

  // Pick up couple edits when a guest tab that was already open regains focus.
  useEffect(() => {
    let lastCheck = 0;
    function handleVisible() {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      if (now - lastCheck < 1500) return;
      lastCheck = now;
      void refreshPageData();
    }
    document.addEventListener("visibilitychange", handleVisible);
    window.addEventListener("focus", handleVisible);
    return () => {
      document.removeEventListener("visibilitychange", handleVisible);
      window.removeEventListener("focus", handleVisible);
    };
  }, [refreshPageData]);

  function handleCopyHashtag() {
    navigator.clipboard.writeText(`#${weddingHashtag}`);
    setCopiedHashtag(true);
    setTimeout(() => setCopiedHashtag(false), 2000);
  }

  async function handleSongSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!songTitle.trim() || !songArtist.trim()) return;
    setSubmittingSong(true);
    try {
      const res = await fetch(`/api/w/${encodeURIComponent(wedding.slug)}/songs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: songTitle.trim(),
          artist: songArtist.trim(),
          requestedBy: songGuestName.trim() || "A Guest",
        }),
      });
      if (res.ok) {
        setSongSuccess(true);
        setSongTitle("");
        setSongArtist("");
        setSongGuestName("");
        setTimeout(() => {
          setSongSuccess(false);
          setShowAddSongModal(false);
        }, 1500);
        await refreshPageData();
      }
    } finally {
      setSubmittingSong(false);
    }
  }

  function renderStatusChip(goal: PublicGoal) {
    if (goal.type === "item") {
      if (goal.displayStatus === "claimed") {
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE8DC] px-3 py-1 text-xs font-semibold text-[#5A5348]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#5A5348]" />
            {t.statusClaimed}
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] border border-[#1A1714]/30 px-3 py-1 text-xs font-semibold text-[#1A1714]">
          <Sparkles className="h-3.5 w-3.5 text-[#1A1714]" />
          {t.statusAvailable}
        </span>
      );
    }

    if (goal.displayStatus === "funded") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] border border-[#1A1714]/30 px-3 py-1 text-xs font-semibold text-[#1A1714]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#1A1714]" />
          {t.statusFunded}
        </span>
      );
    }

    if (goal.displayStatus === "partly_funded") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] border border-[#C9BBA3]/50 px-3 py-1 text-xs font-semibold text-[#1A1714]">
          <Heart className="h-3.5 w-3.5 fill-[#1A1714]" />
          {t.statusPartlyFunded}
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE8DC] px-3 py-1 text-xs font-semibold text-[#5A5348]">
        {t.statusOpen}
      </span>
    );
  }

  function getTypeLabel(type: string) {
    if (type === "item") return t.goalTypeItem;
    if (type === "open") return t.goalTypeOpen;
    return t.goalTypeContribution;
  }

  function getTimelineIcon(icon: string) {
    switch (icon) {
      case "arrival":
        return <LocationArrivalIcon className="h-6 w-6 text-[#8A6D1F]" />;
      case "ceremony":
        return <VenueChapelIcon className="h-6 w-6 text-[#8A6D1F]" />;
      case "toast":
        return <ToastGlassesIcon className="h-6 w-6 text-[#8A6D1F]" />;
      case "dinner":
        return <DinnerSettingIcon className="h-6 w-6 text-[#8A6D1F]" />;
      case "party":
        return <DiscoBallPartyIcon className="h-6 w-6 text-[#8A6D1F]" />;
      default:
        return <VenueChapelIcon className="h-6 w-6 text-[#8A6D1F]" />;
    }
  }

  // Only real, couple-entered events are shown — never fabricated venues.
  const cardTemplate = resolveCardTemplate(wedding.cardTemplateId);
  const ceremonyEvent =
    events.find((e) => /shaadi|vivah|ceremony|pheras|nikah/i.test(e.title)) ||
    events.find((e) => e.icon === "ceremony") ||
    null;
  const venueLine = [wedding.venueName, wedding.venueAddress]
    .filter(Boolean)
    .join(", ");

  const accentInk = cardTemplate.textTone === "light" ? "#8A6D1F" : cardTemplate.accent;
  const countdownUnits: Array<[number, string]> = [
    [timeLeft.days, lang === "hi" ? "Din" : "Days"],
    [timeLeft.hours, lang === "hi" ? "Ghante" : "Hours"],
    [timeLeft.minutes, lang === "hi" ? "Minute" : "Minutes"],
    [timeLeft.seconds, lang === "hi" ? "Second" : "Seconds"],
  ];

  return (
    <div lang={lang} className="relative min-h-screen w-full overflow-x-hidden bg-[#FAF7F2] pb-24 text-[#1A1714]">
      {/* Preview banner for couples inspecting guest view */}
      {isPreview && (
        <div className="relative z-30 border-b border-[#E3D9C8] bg-white px-4 py-2.5 text-center text-xs font-semibold text-[#1A1714]">
          Guest View Preview — this is exactly what your guests experience on web and mobile.{" "}
          <Link href="/couple/dashboard" className="ml-2 text-[#5C0A1E] underline underline-offset-2">
            Back to dashboard →
          </Link>
        </div>
      )}

      {/* Demo wedding: clearly labelled, gifting/payment disabled */}
      {wedding.isDemo && (
        <div className="relative z-30 border-b border-[#C9A227]/50 bg-[#5C0A1E] px-4 py-2.5 text-center text-xs font-semibold text-[#FAF7F2]">
          Demo wedding — this is a sample page. Gifting and payment are
          disabled here; no real money can be sent.
        </div>
      )}

      {/* Brand & language */}
      <header className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5 sm:px-6">
        <Link href="/" className="inline-flex items-baseline gap-3">
          <span className="font-script text-3xl leading-none text-[#1A1714]">AreOne</span>
          <span className="hidden text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6D1F] sm:inline">
            Invitation
          </span>
        </Link>
        <div
          className="inline-flex rounded-full border border-[#E3D9C8] bg-white p-0.5"
          role="group"
          aria-label="Language switch"
        >
          <button
            type="button"
            onClick={() => setLang("en")}
            aria-pressed={lang === "en"}
            className={`min-h-[36px] rounded-full px-4 text-xs font-semibold transition ${
              lang === "en" ? "bg-[#1A1714] text-[#FAF7F2]" : "text-[#5A5348] hover:text-[#1A1714]"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang("hi")}
            aria-pressed={lang === "hi"}
            className={`min-h-[36px] rounded-full px-4 text-xs font-semibold transition ${
              lang === "hi" ? "bg-[#1A1714] text-[#FAF7F2]" : "text-[#5A5348] hover:text-[#1A1714]"
            }`}
          >
            हिंदी
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-6">
        {/* ======================================================
            NEW INVITATION — photo-forward editorial arch.
            Research: docs/card-design-research.md (arch shape,
            serif names on solid ivory, photo leads, no text
            fighting the photograph). Replaces the two-panel
            maroon card at the owner's direction.
            ====================================================== */}
        <article className="invite-card animate-panel-left overflow-hidden rounded-[28px]">
          <div className="grid items-center gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-14">
            {/* Arch photograph — B/W to colour, like the homepage collage */}
            <div className="mx-auto w-full max-w-[380px]">
              <div className="invite-arch group relative aspect-[4/5] w-full overflow-hidden bg-[#EFE8DC]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverPhoto}
                  alt={coupleName}
                  className="h-full w-full object-cover object-top grayscale transition duration-700 group-hover:grayscale-0 group-focus-within:grayscale-0"
                />
              </div>
              <p className="mt-4 text-center text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6D1F]">
                {cardTemplate.name}
              </p>
            </div>

            {/* Editorial names block on solid ivory */}
            <div className="text-center lg:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8A6D1F]">
                {t.weddingOf}
              </p>
              <h1 className="font-editorial mt-4 text-5xl font-medium leading-[1.05] text-[#1A1714] sm:text-7xl">
                {wedding.partner1Name}
                <span className="mx-2 italic sm:mx-3" style={{ color: accentInk }}>
                  &amp;
                </span>
                {wedding.partner2Name}
              </h1>
              <div
                className="mx-auto mt-6 h-px w-24 lg:mx-0"
                style={{ backgroundColor: "#C9A227" }}
                aria-hidden
              />
              <p className="font-editorial mt-6 text-2xl font-semibold tracking-[0.08em] text-[#1A1714] sm:text-3xl">
                {formatWeddingDate(wedding.weddingDate, lang)}
              </p>
              {venueLine && (
                <p className="mt-2 text-base text-[#5A5348]">{venueLine}</p>
              )}
              {wedding.story && (
                <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-[#5A5348] lg:mx-0">
                  {wedding.story}
                </p>
              )}

              {/* Countdown */}
              <div
                className="mx-auto mt-8 grid max-w-md grid-cols-4 divide-x divide-[#E3D9C8] border-y border-[#E3D9C8] py-4 lg:mx-0"
                aria-label={lang === "hi" ? "Shaadi me baaki samay" : "Countdown to the wedding"}
              >
                {countdownUnits.map(([value, label]) => (
                  <div key={label} className="px-1 text-center">
                    <span className="font-editorial block text-3xl font-semibold tabular-nums text-[#1A1714] sm:text-4xl">
                      {value}
                    </span>
                    <span className="mt-1 block text-xs font-semibold uppercase tracking-[0.18em] text-[#8A6D1F]">
                      {label}
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-3 text-xs text-[#5A5348]">
                {lang === "hi" ? "Samay kshetra" : "Times shown in"}{" "}
                {timezoneLabel(wedding.timezone ?? "Asia/Kolkata")} (
                {timezoneAbbreviation(wedding.timezone ?? "Asia/Kolkata", new Date(), lang)})
              </p>
              <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <a
                  href="#events"
                  className="btn-invite inline-flex min-h-[52px] items-center justify-center whitespace-nowrap rounded-full px-8 text-sm font-semibold uppercase tracking-[0.14em]"
                >
                  {lang === "hi" ? "Karyakram dekhein" : "See celebrations"}
                </a>
                <a
                  href="#gifts"
                  className="btn-ivory-ghost min-h-[52px] whitespace-nowrap px-8 text-sm font-semibold uppercase tracking-[0.14em]"
                >
                  {lang === "hi" ? "Shagun dein" : "Gift with meaning"}
                </a>
              </div>
              <p className="mt-4 text-sm text-[#5A5348]">
                {lang === "hi"
                  ? "RSVP ke liye aapka personal invite link istemal karein — wahi aapka jawab couple tak pahunchaata hai."
                  : "To RSVP, use your personal invite link — that is how your answer reaches the couple."}
              </p>
            </div>
          </div>
        </article>

        {/* The chosen invitation card design, full and proud */}
        <section className="mt-14 grid items-center gap-10 sm:mt-20 lg:grid-cols-2" aria-label={lang === "hi" ? "Nimantran card" : "Invitation card"}>
          <div className="order-2 text-center lg:order-1 lg:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8A6D1F]">
              {lang === "hi" ? "Nimantran" : "The invitation"}
            </p>
            <h2 className="font-editorial mt-4 text-4xl font-medium leading-tight text-[#1A1714] sm:text-5xl">
              {coupleName}
            </h2>
            <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[#5A5348] lg:mx-0">
              {lang === "hi"
                ? "Couple ne ye design chuna hai — card, karyakram, RSVP aur shagun, sab isi ek link par jeevant hai."
                : "The couple chose this design — the card, celebrations, RSVP and gifts all live on this one link."}
            </p>
            {ceremonyEvent && (
              <div className="mt-7 space-y-1.5">
                <p className="font-editorial text-2xl font-semibold text-[#1A1714]">
                  {ceremonyEvent.title}
                </p>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#8A6D1F]">
                  {[
                    ceremonyEvent.eventDate
                      ? formatWeddingDate(ceremonyEvent.eventDate, lang)
                      : null,
                    formatTime12h(ceremonyEvent.time),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {(ceremonyEvent.location || wedding.venueName) && (
                  <p className="text-base text-[#5A5348]">
                    {ceremonyEvent.location || wedding.venueName}
                    {ceremonyEvent.venueAddress ? `, ${ceremonyEvent.venueAddress}` : ""}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setViewingEvent(ceremonyEvent)}
                  className="btn-ivory-ghost mt-3 min-h-[48px] px-7 text-sm font-semibold uppercase tracking-[0.14em]"
                >
                  {lang === "hi" ? "Vivaran dekhein" : "View details"}
                </button>
              </div>
            )}
          </div>
          <div className="order-1 mx-auto w-full max-w-[400px] lg:order-2">
            <InvitationCardPreview
              template={cardTemplate}
              partner1Name={wedding.partner1Name}
              partner2Name={wedding.partner2Name}
              dateLabel={formatWeddingDate(wedding.weddingDate, lang)}
              venueLabel={venueLine || null}
              eyebrow={lang === "hi" ? "॥ शुभ विवाह ॥" : "The wedding of"}
              className="rounded-[24px] shadow-[0_30px_70px_-28px_rgba(26,23,20,0.5)] ring-1 ring-[#C9A227]/60"
            />
          </div>
        </section>

        {/* Events timeline */}
        <section id="events" className="mt-16 scroll-mt-8 sm:mt-24" aria-label={lang === "hi" ? "Karyakram" : "Celebrations"}>
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8A6D1F]">
              {lang === "hi" ? "Karyakram" : "Celebrations"}
            </p>
            <h2 className="font-editorial mt-3 text-4xl font-medium text-[#1A1714] sm:text-5xl">
              {lang === "hi" ? "Har pal, ek kahaani" : "Every moment, a chapter"}
            </h2>
            <div className="mx-auto mt-5 h-px w-24 bg-[#C9A227]" aria-hidden />
          </div>

          {events.length > 0 ? (
            <ol className="relative mx-auto mt-12 max-w-2xl space-y-0 before:absolute before:bottom-4 before:left-[19px] before:top-4 before:w-px before:bg-[#C9A227]/60 sm:before:left-1/2">
              {events.map((evt, index) => (
                <li
                  key={evt.id}
                  className={`relative flex gap-5 pb-10 last:pb-0 sm:w-1/2 ${
                    index % 2 === 0
                      ? "sm:pr-12 sm:text-right"
                      : "sm:ml-auto sm:flex-row-reverse sm:pl-12 sm:text-left"
                  }`}
                >
                  <span
                    className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C9A227] bg-[#FAF7F2] ${
                      index % 2 === 0
                        ? "sm:absolute sm:-right-5 sm:top-0"
                        : "sm:absolute sm:-left-5 sm:top-0"
                    }`}
                  >
                    {getTimelineIcon(evt.icon)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-editorial text-xl font-semibold tabular-nums text-[#1A1714]">
                      {[
                        evt.eventDate ? formatWeddingDate(evt.eventDate, lang) : null,
                        formatTime12h(evt.time),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <h3 className="font-editorial mt-1 text-2xl font-medium text-[#1A1714]">
                      {evt.title}
                    </h3>
                    {(evt.location || evt.venueAddress) && (
                      <p className="mt-1 text-base text-[#5A5348]">
                        {[evt.location, evt.venueAddress].filter(Boolean).join(", ")}
                        {evt.mapUrl && (
                          <>
                            {" · "}
                            <a
                              href={evt.mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-[#5C0A1E] underline decoration-[#C9A227] underline-offset-2"
                            >
                              {lang === "hi" ? "Map dekhein" : "View map"}
                            </a>
                          </>
                        )}
                      </p>
                    )}
                    {evt.dressCode && (
                      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6D1F]">
                        {lang === "hi" ? "Pehnaava" : "Dress"}: {evt.dressCode}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => setViewingEvent(evt)}
                      className="mt-2 inline-flex min-h-[44px] items-center text-sm font-semibold text-[#5C0A1E] underline decoration-[#C9A227] underline-offset-4"
                    >
                      {lang === "hi" ? "Vivaran" : "Details"}
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mx-auto mt-10 max-w-md rounded-[24px] border border-[#E3D9C8] bg-white px-6 py-8 text-center text-base leading-relaxed text-[#5A5348]">
              {lang === "hi"
                ? "Karyakramon ki jaankari jald yahan aayegi."
                : "Celebration details will appear here soon."}
            </p>
          )}
        </section>

        {/* Photo strip — B/W to colour on hover */}
        <section className="mt-16 sm:mt-24" aria-label={lang === "hi" ? "Tasveerein" : "Photographs"}>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="group relative aspect-[4/5] overflow-hidden rounded-[24px] bg-[#EFE8DC]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={secondPhoto} alt={coupleName} loading="lazy" className="h-full w-full object-cover grayscale transition duration-700 group-hover:grayscale-0" />
            </div>
            <div className="group relative aspect-[4/5] overflow-hidden rounded-[24px] bg-[#EFE8DC] sm:mt-10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thirdPhoto} alt={coupleName} loading="lazy" className="h-full w-full object-cover grayscale transition duration-700 group-hover:grayscale-0" />
            </div>
          </div>
          {extraPhotos.length > 0 && (
            <div
              className="mt-3 grid gap-3 sm:mt-4 sm:gap-4"
              style={{ gridTemplateColumns: `repeat(${Math.min(extraPhotos.length, 3)}, minmax(0, 1fr))` }}
            >
              {extraPhotos.map((photo, index) => (
                <div key={`${index}-${photo.slice(0, 32)}`} className="group aspect-square overflow-hidden rounded-[20px] bg-[#EFE8DC]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo} alt={`Wedding moment ${index + 4}`} loading="lazy" className="h-full w-full object-cover grayscale transition duration-700 group-hover:grayscale-0" />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Share the love — the one dark maroon section */}
        <section className="mt-16 sm:mt-24" aria-label={lang === "hi" ? "Tasveerein saajha karein" : "Share your photos"}>
          <div className="rounded-[28px] bg-[#5C0A1E] px-6 py-10 text-center text-[#FAF7F2] sm:px-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#C9A227]/80">
              <Camera className="h-5 w-5 text-[#C9A227]" />
            </div>
            <h2 className="font-editorial mt-4 text-3xl font-medium uppercase tracking-[0.14em] sm:text-4xl">
              {lang === "hi" ? "Pyaar baantein" : "Share the love"}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-[#EFE8DC]">
              {lang === "hi"
                ? "Apni tasveerein aur kahaniyaan saajha karke is din ko yaadgaar banayein."
                : "Help us capture our special day by sharing your photos and stories."}
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {wedding.driveUrl && (
                <a
                  href={wedding.driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[#FAF7F2] px-7 text-sm font-semibold tracking-wider text-[#1A1714] transition hover:bg-[#F6E7C1]"
                >
                  <Upload className="h-4 w-4" />
                  {lang === "hi" ? "Tasveerein bhejein" : "Upload your photos"}
                </a>
              )}
              <button
                type="button"
                onClick={handleCopyHashtag}
                className="btn-ghost-light min-h-[52px] px-7 text-sm font-semibold tracking-wider"
              >
                {copiedHashtag ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>COPIED #{weddingHashtag.toUpperCase()}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 opacity-80" />
                    <span>#{weddingHashtag}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Playlist */}
        {wedding.showPlaylist !== false && (
          <section className="mt-16 text-center sm:mt-24" aria-label={lang === "hi" ? "Playlist" : "Wedding playlist"}>
            <div className="flex justify-center">
              <MusicNoteIllustration className="h-11 w-11 text-[#8A6D1F]" />
            </div>
            <h2 className="font-editorial mt-3 text-3xl font-medium uppercase tracking-[0.14em] text-[#1A1714] sm:text-4xl">
              {lang === "hi" ? "Shaadi ki playlist" : "Our wedding playlist"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-base text-[#5A5348]">
              {lang === "hi"
                ? "Ek gaana jodein jo sabko nacha de!"
                : "Add a song to get us dancing all night long!"}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowAddSongModal(true)}
                className="btn-invite inline-flex min-h-[52px] items-center gap-2 rounded-full px-8 text-sm font-semibold uppercase tracking-[0.14em]"
              >
                <Plus className="h-4 w-4" />
                {lang === "hi" ? "Gaana jodein" : "Add a song"}
              </button>
              {wedding.spotifyUrl && (
                <a
                  href={wedding.spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ivory-ghost min-h-[52px] whitespace-nowrap px-8 text-sm font-semibold uppercase tracking-[0.14em]"
                >
                  Spotify
                </a>
              )}
            </div>
            {songs.length > 0 && (
              <div className="mx-auto mt-8 max-w-2xl border-t border-[#E3D9C8] pt-6 text-left">
                <p className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#8A6D1F]">
                  {lang === "hi" ? "Mehmaanon ke gaane" : "Guest song requests"} ({songs.length})
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {songs.slice(0, 8).map((s) => (
                    <span
                      key={s.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E3D9C8] bg-white px-3.5 py-1.5 text-sm text-[#1A1714]"
                    >
                      <Disc3 className="h-3.5 w-3.5 text-[#8A6D1F]" />
                      <span className="font-medium">{s.title}</span>
                      <span className="text-xs text-[#5A5348]">· {s.artist}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ======================================================== */}
        {/* SHAGUN REGISTRY & MEANINGFUL GOALS (Preserved Backend)   */}
        {/* ======================================================== */}
        {wedding.isPaused && (
          <div className="mt-12 flex items-start gap-3 rounded-[28px] border border-[#C9A227]/60 bg-[#5C0A1E] px-6 py-5 text-[#FAF7F2] shadow-lg">
            <PauseCircle className="mt-0.5 h-6 w-6 shrink-0 text-[#C9A227]" />
            <div>
              <p className="font-editorial text-xl font-semibold">{t.pausedTitle}</p>
              <p className="mt-1 text-sm leading-relaxed text-[#EFE8DC]">
                {t.pausedBody}
              </p>
            </div>
          </div>
        )}

        <section id="gifts" className="paper-panel mt-16 scroll-mt-8 rounded-[28px] p-6 sm:mt-24 sm:p-10">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8A6D1F]">
              {lang === "hi" ? "Shagun" : "Gifts with meaning"}
            </span>
            <h2 className="font-editorial mt-3 text-4xl font-medium text-[#1A1714] sm:text-5xl">
              {t.pageHeading}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-[#5A5348]">
              {t.pageSubheading}
            </p>
            <div className="mx-auto mt-5 h-px w-24 bg-[#C9A227]" aria-hidden />
          </div>

          {/* Goal Cards Grid */}
          {goals.length === 0 && (
            <p className="mx-auto mt-10 max-w-md rounded-3xl border border-[#C9A227]/40 bg-[#FAF7F2] px-6 py-8 text-center text-sm leading-relaxed text-[#5A5348]">
              {lang === "hi"
                ? "Abhi shagun ke liye koi goal nahi rakha gaya hai — aapka aashirvaad aur upasthiti hi sabse bada uphaar hai."
                : "No shagun goals have been added yet — your blessings and presence are the greatest gift."}
            </p>
          )}
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {goals.map((goal) => {
              const isItemTaken =
                goal.type === "item" && goal.displayStatus === "claimed";
              const isClosedFunded =
                goal.type === "contribution" &&
                goal.displayStatus === "funded" &&
                !goal.allowOverfund;

              const target = goal.targetAmount ?? 0;
              const amountsVisible =
                goal.receivedAmount !== null && goal.pledgedAmount !== null;
              const receivedPct =
                target > 0 && goal.receivedAmount !== null
                  ? Math.min(100, (goal.receivedAmount / target) * 100)
                  : 0;
              const pledgedPct =
                target > 0 && goal.pledgedAmount !== null
                  ? Math.min(100 - receivedPct, (goal.pledgedAmount / target) * 100)
                  : 0;

              return (
                <article
                  key={goal.id}
                  className={`paper-card overflow-hidden rounded-[28px] transition-all duration-300 hover:shadow-md ${
                    isItemTaken ? "opacity-75" : ""
                  }`}
                >
                  {goal.image && (
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#EFE8DC]">
                      <img
                        src={goal.image}
                        alt={goal.title}
                        className={`h-full w-full object-cover ${
                          isItemTaken ? "grayscale-[40%]" : ""
                        }`}
                      />
                    </div>
                  )}

                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5A5348]">
                        {getTypeLabel(goal.type)}
                      </span>
                      {renderStatusChip(goal)}
                    </div>

                    <h3 className="font-editorial mt-2 text-2xl font-normal text-[#1A1714]">
                      {goal.title}
                    </h3>

                    {goal.description && (
                      <p className="mt-2 text-sm leading-relaxed text-[#5A5348]">
                        {goal.description}
                      </p>
                    )}

                    {/* Contribution Progress — amounts only if the couple
                        opted to show them; otherwise just the target. */}
                    {goal.type === "contribution" && target > 0 && (
                      <div className="mt-4 space-y-2 rounded-2xl bg-[#EFE8DC]/50 p-3.5 border border-[#C9BBA3]/25">
                        {amountsVisible ? (
                          <>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFE8DC]">
                              <div className="flex h-full w-full">
                                <div
                                  style={{ width: `${receivedPct}%` }}
                                  className="h-full bg-[#1A1714] transition-all duration-500"
                                />
                                <div
                                  style={{ width: `${pledgedPct}%` }}
                                  className="h-full bg-[#C9BBA3] transition-all duration-500"
                                />
                              </div>
                            </div>
                            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-[#1A1714]">
                                  <span className="h-2 w-2 rounded-full bg-[#1A1714]" />
                                  {formatMoney(goal.receivedAmount ?? 0, wedding.currency ?? "INR", lang)} {t.receivedLabel}
                                </span>
                                {(goal.pledgedAmount ?? 0) > 0 && (
                                  <span className="inline-flex items-center gap-1.5 text-[#5A5348]">
                                    <span className="h-2 w-2 rounded-full bg-[#C9BBA3]" />
                                    {formatMoney(goal.pledgedAmount ?? 0, wedding.currency ?? "INR", lang)} {t.pledgedLabel}
                                  </span>
                                )}
                              </div>
                              <span className="font-semibold tabular-nums text-[#1A1714]">
                                {t.ofTarget} {formatMoney(target, wedding.currency ?? "INR", lang)}
                              </span>
                            </div>
                          </>
                        ) : (
                          <p className="text-xs font-semibold tabular-nums text-[#1A1714]">
                            {t.ofTarget} {formatMoney(target, wedding.currency ?? "INR", lang)}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Open Goal Info */}
                    {goal.type === "open" && (
                      <div className="mt-3">
                        <p className="text-xs text-[#5A5348]">{t.openGoalNote}</p>
                        {goal.publicContributorCount !== null &&
                          goal.publicContributorCount > 0 && (
                            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A1714]">
                              <Users className="h-3.5 w-3.5" />
                              {t.peopleContributed(goal.publicContributorCount)}
                            </p>
                          )}
                      </div>
                    )}

                    {/* Contributors */}
                    {goal.contributors.length > 0 && (
                      <div className="mt-3.5 rounded-2xl border border-[#C9BBA3]/30 bg-[#FAF7F2] px-3.5 py-2.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#5A5348]">
                          {t.giftedBy}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {goal.contributors.map((c) => (
                            <span
                              key={c.id}
                              className="inline-flex items-center gap-1 rounded-full border border-[#C9BBA3]/30 bg-white px-2.5 py-0.5 text-xs text-[#1A1714]"
                            >
                              <span>{c.name ?? t.aFriend}</span>
                              {c.amount !== null && (
                                <span className="font-semibold text-[#1A1714]">
                                  {formatMoney(c.amount, wedding.currency ?? "INR", lang)}
                                </span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Button */}
                    <div className="mt-5">
                      {isItemTaken ? (
                        <button
                          type="button"
                          disabled
                          className="min-h-[52px] w-full cursor-not-allowed rounded-full border border-[#C9BBA3]/40 bg-[#EFE8DC] text-xs font-semibold uppercase tracking-wider text-[#5A5348]"
                        >
                          {t.itemClaimedButton}
                        </button>
                      ) : isClosedFunded || !goal.canClaim ? (
                        <button
                          type="button"
                          disabled
                          className="min-h-[52px] w-full cursor-not-allowed rounded-full border border-[#C9BBA3]/40 bg-[#EFE8DC] text-xs font-semibold uppercase tracking-wider text-[#5A5348]"
                        >
                          {wedding.isDemo
                            ? "Demo — gifting disabled"
                            : wedding.isPaused
                              ? t.pausedTitle
                              : t.goalFundedButton}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedGoal(goal)}
                          className="btn-invite min-h-[52px] w-full rounded-full text-sm font-semibold uppercase tracking-[0.14em]"
                        >
                          {t.goalButton}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Already Received Gifts */}
          {receivedGifts.length > 0 && (
            <div className="mt-10 rounded-[28px] border border-[#C9BBA3]/30 bg-[#EFE8DC]/50 p-6">
              <div className="flex items-center gap-2.5">
                <Gift className="h-5 w-5 text-[#1A1714]" />
                <h3 className="font-editorial text-xl font-normal text-[#1A1714]">
                  {t.alreadyWithUsTitle}
                </h3>
              </div>
              <ul className="mt-4 divide-y divide-[#C9BBA3]/25 rounded-2xl border border-[#C9BBA3]/25 bg-white">
                {receivedGifts.map((gift) => (
                  <li
                    key={gift.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                  >
                    <span className="flex items-center gap-2 text-xs font-medium text-[#1A1714]">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1A1714]" />
                      <span>{gift.itemName}</span>
                    </span>
                    {gift.givenBy && (
                      <span className="text-xs text-[#5A5348]">
                        {t.givenByPrefix} {gift.givenBy}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Direct UPI Guarantee */}
          <footer className="mt-10 border-t border-[#C9BBA3]/30 pt-6 text-center">
            <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7F2] border border-[#1A1714]/30 text-[#1A1714]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <p className="mt-2 text-xs font-medium text-[#1A1714]">
              {t.footerTrust}
            </p>
            <p className="mt-0.5 text-xs text-[#5A5348]">{t.footerSub}</p>
          </footer>
        </section>
      </main>

      {/* ======================================================== */}
      {/* MODALS: Claim Sheet, Add a Song, Event Details           */}
      {/* ======================================================== */}

      {/* Claim / UPI Sheet */}
      <GuestClaimSheet
        currency={wedding.currency ?? "INR"}
        paymentMethods={wedding.paymentMethods ?? ["upi", "cash"]}
        slug={wedding.slug}
        coupleName={coupleName}
        allowAnonymous={wedding.allowAnonymous}
        goal={selectedGoal}
        lang={lang}
        onClose={() => setSelectedGoal(null)}
        onClaimSuccess={refreshPageData}
      />

      {/* Add a Song Modal */}
      {showAddSongModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="paper-panel w-full max-w-sm rounded-[32px] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Music className="h-5 w-5 text-[#1A1714]" />
                <h3 className="font-editorial text-2xl font-normal text-[#1A1714]">
                  Add A Song
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSongModal(false)}
                className="rounded-full p-1 text-[#5A5348] hover:bg-[#EFE8DC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-1.5 text-xs text-[#5A5348]">
              Request a favorite song to get everyone dancing with {coupleName}.
            </p>

            <form onSubmit={handleSongSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#1A1714]">
                  Song Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kala Chashma"
                  value={songTitle}
                  onChange={(e) => setSongTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#C9BBA3]/40 bg-[#FAF7F2] px-3.5 py-2 text-xs text-[#1A1714] focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1714]">
                  Artist *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Amar Arshi & Badshah"
                  value={songArtist}
                  onChange={(e) => setSongArtist(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#C9BBA3]/40 bg-[#FAF7F2] px-3.5 py-2 text-xs text-[#1A1714] focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1714]">
                  Your Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ananya & Vikram"
                  value={songGuestName}
                  onChange={(e) => setSongGuestName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#C9BBA3]/40 bg-[#FAF7F2] px-3.5 py-2 text-xs text-[#1A1714] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submittingSong}
                  className="btn-olive w-full rounded-full py-2.5 text-xs font-semibold uppercase tracking-wider"
                >
                  {songSuccess
                    ? "✓ Added to Playlist!"
                    : submittingSong
                    ? "Submitting..."
                    : "Add to Queue"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Event Details Modal */}
      {viewingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="paper-panel w-full max-w-sm rounded-[32px] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="font-editorial text-lg font-semibold tabular-nums text-[#5C0A1E]">
                {[
                  viewingEvent.eventDate
                    ? formatWeddingDate(viewingEvent.eventDate, lang)
                    : null,
                  formatTime12h(viewingEvent.time),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
              <button
                type="button"
                onClick={() => setViewingEvent(null)}
                className="rounded-full p-1 text-[#5A5348] hover:bg-[#EFE8DC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h3 className="font-editorial mt-2 text-2xl font-normal text-[#1A1714]">
              {viewingEvent.title}
            </h3>

            {(viewingEvent.location || viewingEvent.venueAddress) && (
              <p className="mt-2 flex items-start gap-1.5 text-sm font-medium text-[#5C0A1E]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {[viewingEvent.location, viewingEvent.venueAddress]
                    .filter(Boolean)
                    .join(", ")}
                  {viewingEvent.mapUrl && (
                    <>
                      {" · "}
                      <a
                        href={viewingEvent.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline decoration-[#C9A227] underline-offset-2"
                      >
                        {lang === "hi" ? "Map dekhein" : "View map"}
                      </a>
                    </>
                  )}
                </span>
              </p>
            )}
            {viewingEvent.dressCode && (
              <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#8A6D1F]">
                {lang === "hi" ? "Pehnaava" : "Dress"}: {viewingEvent.dressCode}
              </p>
            )}

            {viewingEvent.description ? (
              <p className="mt-3 text-xs leading-relaxed text-[#5A5348]">
                {viewingEvent.description}
              </p>
            ) : (
              <p className="mt-3 text-xs italic text-[#5A5348]">
                We look forward to celebrating this special moment together with you.
              </p>
            )}

            <div className="mt-5 border-t border-[#C9BBA3]/30 pt-4">
              <button
                type="button"
                onClick={() => setViewingEvent(null)}
                className="btn-olive w-full rounded-full py-2 text-xs font-semibold uppercase tracking-wider"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
