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
import { GUEST_COPY, type SupportedLang } from "@/lib/i18n";
import { formatINR, formatTime12h, formatWeddingDate } from "@/lib/format";
import { resolveCardTemplate } from "@/lib/card-templates";
import { InvitationCardPreview } from "@/components/InvitationCardPreview";
import { GuestClaimSheet, type PublicGoal } from "@/components/GuestClaimSheet";
import {
  BotanicalCornerSprig,
  BotanicalSprig,
  DinnerSettingIcon,
  DiscoBallPartyIcon,
  LocationArrivalIcon,
  MusicNoteIllustration,
  ToastGlassesIcon,
  VenueChapelIcon,
} from "@/components/WeddingIcons";
import {
  TornEdgeBottom,
  TornEdgeTop,
} from "@/components/TornPaperDivider";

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
  const [lang, setLang] = useState<SupportedLang>(
    initialData.wedding.language === "hi" ? "hi" : "en"
  );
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
    function calculateCountdown() {
      const target = new Date(wedding.weddingDate).getTime();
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
  }, [wedding.weddingDate]);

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
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EEE7DA] px-3 py-1 text-xs font-semibold text-[#777166]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#777166]" />
            {t.statusClaimed}
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F0] border border-[#85866B]/30 px-3 py-1 text-xs font-semibold text-[#696B55]">
          <Sparkles className="h-3.5 w-3.5 text-[#85866B]" />
          {t.statusAvailable}
        </span>
      );
    }

    if (goal.displayStatus === "funded") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F0] border border-[#85866B]/30 px-3 py-1 text-xs font-semibold text-[#696B55]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#85866B]" />
          {t.statusFunded}
        </span>
      );
    }

    if (goal.displayStatus === "partly_funded") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F0] border border-[#B7A991]/50 px-3 py-1 text-xs font-semibold text-[#85866B]">
          <Heart className="h-3.5 w-3.5 fill-[#85866B]" />
          {t.statusPartlyFunded}
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#EEE7DA] px-3 py-1 text-xs font-semibold text-[#777166]">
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
        return <LocationArrivalIcon className="h-6 w-6 text-[#C9A227]" />;
      case "ceremony":
        return <VenueChapelIcon className="h-6 w-6 text-[#C9A227]" />;
      case "toast":
        return <ToastGlassesIcon className="h-6 w-6 text-[#C9A227]" />;
      case "dinner":
        return <DinnerSettingIcon className="h-6 w-6 text-[#C9A227]" />;
      case "party":
        return <DiscoBallPartyIcon className="h-6 w-6 text-[#C9A227]" />;
      default:
        return <VenueChapelIcon className="h-6 w-6 text-[#C9A227]" />;
    }
  }

  // Only real, couple-entered events are shown — never fabricated venues.
  const cardTemplate = resolveCardTemplate(wedding.cardTemplateId);
  const ceremonyEvent =
    events.find((e) => /shaadi|vivah|ceremony|pheras|nikah/i.test(e.title)) ||
    events.find((e) => e.icon === "ceremony") ||
    null;
  const receptionEvent =
    events.find(
      (e) => e !== ceremonyEvent && /reception|walima/i.test(e.title)
    ) || null;
  const venueLine = [wedding.venueName, wedding.venueAddress]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#2A050F] pb-24 text-[#49463E]">
      {/* ======================================================== */}
      {/* FULL-SCREEN MUTED GRAYSCALE BLURRED PHOTOGRAPHIC BG      */}
      {/* ======================================================== */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <img
          src={coverPhoto}
          alt=""
          className="h-full w-full object-cover brightness-[0.45] contrast-110 sepia-[0.35] blur-md scale-105 animate-subtle-scale"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#420615]/70 via-[#5C0A1E]/45 to-[#2A050F]/85 backdrop-blur-[2px]" />
      </div>

      {/* Preview banner for couples inspecting guest view */}
      {isPreview && (
        <div className="relative z-30 border-b border-[#B7A991]/40 bg-[#FAF7F0] px-4 py-2.5 text-center text-xs font-semibold text-[#49463E]">
          Guest View Preview — this is exactly what your guests experience on web and mobile.{" "}
          <Link
            href="/couple/dashboard"
            className="ml-2 underline text-[#85866B] hover:text-[#696B55]"
          >
            Back to dashboard →
          </Link>
        </div>
      )}

      {/* Demo wedding: clearly labelled, gifting/payment disabled */}
      {wedding.isDemo && (
        <div className="relative z-30 border-b border-[#C9A227]/50 bg-[#420615] px-4 py-2.5 text-center text-xs font-semibold text-[#F6E7C1]">
          Demo wedding — this is a sample page. Gifting and payment are
          disabled here; no real money can be sent.
        </div>
      )}

      {/* Top Floating Utility Bar (Brand & Language Switcher) */}
      <header className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 rounded-full border border-[#C9A227]/50 bg-[#420615]/60 px-4 py-1.5 backdrop-blur-md transition hover:bg-[#420615]/80"
        >
          <span className="font-script text-2xl text-[#F6E7C1]">AreOne</span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#EEE7DA]/80">
            Invitation
          </span>
        </Link>

        {/* English | हिंदी Toggle */}
        <div
          className="inline-flex rounded-full border border-white/20 bg-black/30 p-0.5 shadow-sm backdrop-blur-md"
          role="group"
          aria-label="Language switch"
        >
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`min-h-[28px] rounded-full px-3 text-xs font-semibold transition ${
              lang === "en"
                ? "bg-[#5C0A1E] text-[#F6E7C1] ring-1 ring-[#C9A227]/70"
                : "text-white/80 hover:text-white"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang("hi")}
            className={`min-h-[28px] rounded-full px-3 text-xs font-semibold transition ${
              lang === "hi"
                ? "bg-[#5C0A1E] text-[#F6E7C1] ring-1 ring-[#C9A227]/70"
                : "text-white/80 hover:text-white"
            }`}
          >
            हिंदी
          </button>
        </div>
      </header>

      {/* ======================================================== */}
      {/* INVITATION PANELS CONTAINER (Desktop: 2 side-by-side)     */}
      {/* ======================================================== */}
      <main className="relative z-10 mx-auto max-w-5xl px-4 pt-2 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-10">
          {/* ==================================================== */}
          {/* LEFT PANEL --- MAIN INVITATION CARD                  */}
          {/* ==================================================== */}
          <article className="invite-card animate-panel-left relative overflow-hidden rounded-[36px] pb-10">
            {/* 1. Invitation card hero — chosen template artwork, or
                the classic maroon arch photo design */}
            {cardTemplate.artwork ? (
              <div className="px-4 pt-4 sm:px-5 sm:pt-5">
                <InvitationCardPreview
                  template={cardTemplate}
                  partner1Name={wedding.partner1Name}
                  partner2Name={wedding.partner2Name}
                  dateLabel={formatWeddingDate(wedding.weddingDate, lang)}
                  venueLabel={venueLine || null}
                  className="rounded-[28px] shadow-[0_18px_44px_-16px_rgba(66,6,21,0.55)] ring-1 ring-[#C9A227]/50"
                />
              </div>
            ) : (
              <div className="px-5 pt-6 sm:px-7"><div className="invite-arch relative aspect-[4/4.6] w-full overflow-hidden bg-[#F3E6CF]">
                <img
                  src={coverPhoto}
                  alt={coupleName}
                  className="h-full w-full object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#420615]/85 via-[#5C0A1E]/15 to-transparent" />

                {/* Invitation Introduction Overlay */}
                <div className="absolute inset-x-0 bottom-6 px-6 text-center text-[#FAF7F0] sm:px-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#F6E7C1]">
                    We&apos;re Getting Married
                  </p>

                  {/* Expressive Script Names */}
                  <h1 className="font-script my-1.5 text-6xl font-normal leading-tight text-[#FFF9EE] drop-shadow-[0_2px_10px_rgba(66,6,21,0.6)] sm:text-7xl">
                    {wedding.partner1Name} & {wedding.partner2Name}
                  </h1>

                  {/* Refined Serif Wedding Date */}
                  <p className="font-editorial text-xl font-semibold tracking-[0.18em] text-[#F6E7C1]">
                    {formatWeddingDate(wedding.weddingDate, lang)}
                  </p>

                  {/* Subtle Botanical Sprig Overlay */}
                  <div className="mt-2 flex justify-center text-[#FAF7F0]/65">
                    <span className="text-sm tracking-[0.5em] text-[#C9A227]">◆ ◆ ◆</span>
                  </div>
                </div>
              </div>
              </div>
            )}

            {/* Gold divider under the arch */}
            <div className="mx-8 mt-7 flex items-center justify-center gap-2 text-[#C9A227]">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C9A227]" />
              <span className="text-xs">◆</span>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C9A227]" />
            </div>

            {/* 3. Countdown Section */}
            <div className="px-6 pt-3 pb-6 text-center sm:px-8">
              <div className="grid grid-cols-4 divide-x divide-[#C9A227]/40 border-b border-[#C9A227]/35 pb-6 pt-1 text-center">
                <div className="px-1">
                  <span className="font-editorial block text-4xl font-semibold tabular-nums text-[#5C0A1E] sm:text-[42px]">
                    {timeLeft.days}
                  </span>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7B1E]">
                    Days
                  </p>
                </div>
                <div className="px-1">
                  <span className="font-editorial block text-4xl font-semibold tabular-nums text-[#5C0A1E] sm:text-[42px]">
                    {timeLeft.hours}
                  </span>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7B1E]">
                    Hours
                  </p>
                </div>
                <div className="px-1">
                  <span className="font-editorial block text-4xl font-semibold tabular-nums text-[#5C0A1E] sm:text-[42px]">
                    {timeLeft.minutes}
                  </span>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7B1E]">
                    Minutes
                  </p>
                </div>
                <div className="px-1">
                  <span className="font-editorial block text-4xl font-semibold tabular-nums text-[#C9A227] sm:text-[42px]">
                    {timeLeft.seconds}
                  </span>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7B1E]">
                    Seconds
                  </p>
                </div>
              </div>

              {/* Delicate Botanical Divider */}
              <div className="my-6 flex justify-center">
                <BotanicalSprig className="w-24 text-[#C9A227]" />
              </div>

              {/* 4. Main function details — only what the couple entered */}
              {ceremonyEvent ? (
                <section className="space-y-3 py-2">
                  <div className="flex justify-center">
                    <VenueChapelIcon className="h-11 w-11 text-[#C9A227]" />
                  </div>
                  <h2 className="font-editorial text-3xl font-semibold text-[#5C0A1E] sm:text-4xl">
                    {ceremonyEvent.title}
                  </h2>
                  <div className="text-sm font-semibold uppercase tracking-[0.22em] text-[#9A7B1E]">
                    <span>
                      —{" "}
                      {[
                        ceremonyEvent.eventDate
                          ? formatWeddingDate(ceremonyEvent.eventDate, lang)
                          : null,
                        formatTime12h(ceremonyEvent.time),
                      ]
                        .filter(Boolean)
                        .join(" · ")}{" "}
                      —
                    </span>
                  </div>
                  {(ceremonyEvent.location || wedding.venueName) && (
                    <p className="font-editorial text-lg font-semibold uppercase tracking-wider text-[#5C0A1E]">
                      {ceremonyEvent.location || wedding.venueName}
                    </p>
                  )}
                  {(ceremonyEvent.venueAddress || ceremonyEvent.description) && (
                    <p className="text-[15px] text-[#6B5A4E]">
                      {ceremonyEvent.venueAddress || ceremonyEvent.description}
                    </p>
                  )}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setViewingEvent(ceremonyEvent)}
                      className="btn-invite inline-flex min-h-[48px] items-center rounded-full px-8 text-sm font-semibold uppercase tracking-[0.16em]"
                    >
                      View Details
                    </button>
                  </div>
                </section>
              ) : venueLine ? (
                <section className="space-y-3 py-2">
                  <div className="flex justify-center">
                    <VenueChapelIcon className="h-11 w-11 text-[#C9A227]" />
                  </div>
                  <h2 className="font-editorial text-3xl font-semibold text-[#5C0A1E] sm:text-4xl">
                    {lang === "hi" ? "स्थान" : "Venue"}
                  </h2>
                  <p className="font-editorial text-lg font-semibold uppercase tracking-wider text-[#5C0A1E]">
                    {wedding.venueName}
                  </p>
                  {wedding.venueAddress && (
                    <p className="text-[15px] text-[#6B5A4E]">{wedding.venueAddress}</p>
                  )}
                </section>
              ) : null}

              {receptionEvent && (
                <>
                  <div className="my-6 flex justify-center">
                    <BotanicalSprig className="w-24 text-[#C9A227]" />
                  </div>
                  <section className="space-y-3 py-2">
                    <div className="flex justify-center">
                      <ToastGlassesIcon className="h-11 w-11 text-[#C9A227]" />
                    </div>
                    <h2 className="font-editorial text-3xl font-semibold text-[#5C0A1E] sm:text-4xl">
                      {receptionEvent.title}
                    </h2>
                    <div className="text-sm font-semibold uppercase tracking-[0.22em] text-[#9A7B1E]">
                      <span>
                        —{" "}
                        {[
                          receptionEvent.eventDate
                            ? formatWeddingDate(receptionEvent.eventDate, lang)
                            : null,
                          formatTime12h(receptionEvent.time),
                        ]
                          .filter(Boolean)
                          .join(" · ")}{" "}
                        —
                      </span>
                    </div>
                    {(receptionEvent.location || wedding.venueName) && (
                      <p className="font-editorial text-lg font-semibold uppercase tracking-wider text-[#5C0A1E]">
                        {receptionEvent.location || wedding.venueName}
                      </p>
                    )}
                    {(receptionEvent.venueAddress || receptionEvent.description) && (
                      <p className="text-[15px] text-[#6B5A4E]">
                        {receptionEvent.venueAddress || receptionEvent.description}
                      </p>
                    )}
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setViewingEvent(receptionEvent)}
                        className="btn-invite inline-flex min-h-[48px] items-center rounded-full px-8 text-sm font-semibold uppercase tracking-[0.16em]"
                      >
                        View Details
                      </button>
                    </div>
                  </section>
                </>
              )}
            </div>

            {/* 6. Closing Photograph with Torn Deckled Transition */}
            <div className="relative mt-4">
              <TornEdgeTop fillColor="#FFF9EE" className="w-full -mb-5 relative z-10 block rotate-180" />
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EEE7DA]">
                <img
                  src={thirdPhoto}
                  alt="Couple embracing"
                  className="h-full w-full object-cover object-bottom"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              </div>
              {extraPhotos.length > 0 && (
                <div
                  className="grid gap-0.5"
                  style={{
                    gridTemplateColumns: `repeat(${Math.min(extraPhotos.length, 3)}, minmax(0, 1fr))`,
                  }}
                >
                  {extraPhotos.map((photo, index) => (
                    <div key={`${index}-${photo.slice(0, 32)}`} className="aspect-square overflow-hidden bg-[#EEE7DA]">
                      <img
                        src={photo}
                        alt={`Wedding moment ${index + 4}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </article>

          {/* ==================================================== */}
          {/* RIGHT PANEL --- WEDDING EXPERIENCE CARD              */}
          {/* ==================================================== */}
          <article className="invite-card animate-panel-right relative overflow-hidden rounded-[36px]">
            {/* 1. Monogram & Header */}
            <div className="px-6 pt-8 pb-5 text-center sm:px-8">
              <div className="flex items-center justify-center gap-3">
                <span className="font-script text-5xl text-[#5C0A1E]">AreOne</span>
              </div>
              <div className="mt-1 flex items-center justify-center gap-3 text-[13px] font-semibold uppercase tracking-[0.24em] text-[#9A7B1E]">
                <span className="text-[#C9A227]">◆</span>
                <span>The Wedding Day</span>
                <span className="text-[#C9A227]">◆</span>
              </div>
              <div className="mx-auto mt-4 flex items-center justify-center gap-2"><span className="h-px w-12 bg-gradient-to-r from-transparent to-[#C9A227]" /><span className="text-[10px] text-[#C9A227]">◆</span><span className="h-px w-12 bg-gradient-to-l from-transparent to-[#C9A227]" /></div>

              {/* 2. Event Timeline — real functions only */}
              {events.length > 0 ? (
                <div className="relative mx-auto mt-8 max-w-sm space-y-7 text-left before:absolute before:bottom-3 before:left-[19px] before:top-3 before:w-[1px] before:bg-[#C9A227]/60">
                  {events.map((evt) => (
                    <div key={evt.id} className="relative flex items-start gap-5 pl-1">
                      <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C9A227]/70 bg-[#5C0A1E] shadow-[0_6px_16px_-6px_rgba(92,10,30,0.7)]">
                        {getTimelineIcon(evt.icon)}
                      </div>
                      <div className="flex-1 pt-0.5">
                        <span className="font-editorial text-lg font-semibold tabular-nums text-[#5C0A1E]">
                          {[
                            evt.eventDate
                              ? formatWeddingDate(evt.eventDate, lang)
                              : null,
                            formatTime12h(evt.time),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                        <p className="text-sm font-semibold uppercase tracking-wider text-[#6B5A4E]">
                          {evt.title}
                        </p>
                        {(evt.location || evt.venueAddress) && (
                          <p className="mt-0.5 text-sm text-[#6B5A4E]">
                            {[evt.location, evt.venueAddress]
                              .filter(Boolean)
                              .join(", ")}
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
                          <p className="mt-0.5 text-xs uppercase tracking-wider text-[#9A7B1E]">
                            {lang === "hi" ? "Pehnaava" : "Dress"}: {evt.dressCode}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mx-auto mt-8 max-w-xs rounded-3xl border border-[#C9A227]/40 bg-[#FFF9EE]/70 px-5 py-6 text-center text-sm leading-relaxed text-[#6B5A4E]">
                  {lang === "hi"
                    ? "Karyakramon ki jaankari jald yahan aayegi."
                    : "Function details will appear here soon."}
                </p>
              )}
            </div>

            {/* 3. Embedded Joyful Couple Photograph with Torn Edges */}
            <div className="relative my-4">
              <TornEdgeTop fillColor="#FFF9EE" className="w-full -mb-5 relative z-10 block rotate-180" />
              <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#EEE7DA]">
                <img
                  src={secondPhoto}
                  alt="Couple laughing"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <TornEdgeBottom fillColor="#FFF9EE" className="w-full -mt-5 relative z-10 block" />
            </div>

            {/* 4. Social Sharing Section (Dusty Blue Paper Panel) */}
            <div className="relative mx-4 my-6 sm:mx-6">
              <div className="rounded-[28px] border border-[#C9A227]/60 bg-gradient-to-br from-[#5C0A1E] via-[#6E0C26] to-[#420615] px-6 py-8 text-center text-[#F6E7C1] shadow-[0_18px_40px_-18px_rgba(66,6,21,0.8)]">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#C9A227]/70 bg-white/10">
                  <Camera className="h-5 w-5 text-[#C9A227]" />
                </div>
                <h3 className="font-editorial mt-3 text-2xl font-semibold uppercase tracking-[0.18em] text-[#FFF9EE]">
                  Share The Love
                </h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-[#F6E7C1]/85">
                  Help us capture our special day by sharing your photos and stories.
                </p>

                <div className="mt-4 flex flex-col items-center gap-2.5">
                  {wedding.driveUrl && (
                    <a
                      href={wedding.driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#C9A227]/80 bg-[#FFF9EE] px-7 text-sm font-semibold tracking-wider text-[#5C0A1E] transition hover:bg-[#F6E7C1]"
                    >
                      <Upload className="h-3.5 w-3.5 text-white/85" />
                      Upload your photos
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyHashtag}
                    className={
                      wedding.driveUrl
                        ? "inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#C9A227]/70 bg-white/10 px-6 text-sm font-semibold tracking-wider text-[#F6E7C1] transition hover:bg-white/20"
                        : "inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#C9A227]/80 bg-[#FFF9EE] px-7 text-sm font-semibold tracking-wider text-[#5C0A1E] transition hover:bg-[#F6E7C1]"
                    }
                  >
                    {copiedHashtag ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>COPIED #{weddingHashtag.toUpperCase()}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 opacity-75" />
                        <span>#{weddingHashtag}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* 5. Wedding Playlist Section */}
            {wedding.showPlaylist !== false && (
            <div className="px-6 py-6 text-center sm:px-8">
              <div className="flex justify-center">
                <MusicNoteIllustration className="h-11 w-11 text-[#C9A227]" />
              </div>
              <h3 className="font-editorial mt-2 text-2xl font-semibold uppercase tracking-[0.18em] text-[#5C0A1E]">
                Our Wedding Playlist
              </h3>
              <p className="mx-auto mt-1.5 max-w-xs text-sm text-[#6B5A4E]">
                Add a song to get us dancing all night long!
              </p>

              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAddSongModal(true)}
                  className="btn-invite inline-flex min-h-[48px] items-center gap-2 rounded-full px-8 text-sm font-semibold uppercase tracking-[0.16em]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add A Song
                </button>
              </div>

              {/* Guest song requests list if present */}
              {songs.length > 0 && (
                <div className="mt-6 border-t border-[#C9A227]/35 pt-4 text-left">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777166]">
                    Guest Song Requests ({songs.length})
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {songs.slice(0, 4).map((s) => (
                      <span
                        key={s.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#B7A991]/35 bg-[#FAF7F0] px-3 py-1 text-xs text-[#49463E]"
                      >
                        <Disc3 className="h-3 w-3 text-[#85866B]" />
                        <span className="font-medium">{s.title}</span>
                        <span className="text-[10px] text-[#777166]">· {s.artist}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              </div>
            )}

            {/* 6. Closing Signature */}
            <div className="px-6 pb-8 pt-4 text-center sm:px-8">
              <div className="border-t border-[#C9A227]/40 pt-6">
                <div className="flex items-center justify-center gap-3">
                  <span className="font-script text-4xl text-[#5C0A1E]">AreOne</span>
                  <span className="tracking-[0.4em] text-[#C9A227]">◆◆◆</span>
                </div>
              </div>
            </div>
          </article>
        </div>

        {/* ======================================================== */}
        {/* SHAGUN REGISTRY & MEANINGFUL GOALS (Preserved Backend)   */}
        {/* ======================================================== */}
        {wedding.isPaused && (
          <div className="mt-12 flex items-start gap-3 rounded-[28px] border border-[#C9A227]/60 bg-[#5C0A1E] px-6 py-5 text-[#F6E7C1] shadow-lg">
            <PauseCircle className="mt-0.5 h-6 w-6 shrink-0 text-[#C9A227]" />
            <div>
              <p className="font-editorial text-xl font-semibold">{t.pausedTitle}</p>
              <p className="mt-1 text-sm leading-relaxed text-[#F6E7C1]/85">
                {t.pausedBody}
              </p>
            </div>
          </div>
        )}

        <section className="paper-panel mt-12 rounded-[36px] p-6 sm:p-10 shadow-lg">
          <div className="text-center">
            <span className="font-editorial text-xs font-semibold tracking-widest text-[#85866B]">
              🌿 Wedding Registry 🌿
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-normal uppercase tracking-wider text-[#49463E] sm:text-4xl">
              {t.pageHeading}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#777166]">
              {wedding.story || t.pageSubheading}
            </p>
            <div className="mx-auto mt-4 h-[1px] w-20 bg-[#B7A991]/40" />
          </div>

          {/* Goal Cards Grid */}
          {goals.length === 0 && (
            <p className="mx-auto mt-10 max-w-md rounded-3xl border border-[#C9A227]/40 bg-[#FFF9EE] px-6 py-8 text-center text-sm leading-relaxed text-[#6B5A4E]">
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
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#EEE7DA]">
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
                      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777166]">
                        {getTypeLabel(goal.type)}
                      </span>
                      {renderStatusChip(goal)}
                    </div>

                    <h3 className="font-editorial mt-2 text-2xl font-normal text-[#49463E]">
                      {goal.title}
                    </h3>

                    {goal.description && (
                      <p className="mt-2 text-xs leading-relaxed text-[#777166]">
                        {goal.description}
                      </p>
                    )}

                    {/* Contribution Progress — amounts only if the couple
                        opted to show them; otherwise just the target. */}
                    {goal.type === "contribution" && target > 0 && (
                      <div className="mt-4 space-y-2 rounded-2xl bg-[#EEE7DA]/50 p-3.5 border border-[#B7A991]/25">
                        {amountsVisible ? (
                          <>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEE7DA]">
                              <div className="flex h-full w-full">
                                <div
                                  style={{ width: `${receivedPct}%` }}
                                  className="h-full bg-[#85866B] transition-all duration-500"
                                />
                                <div
                                  style={{ width: `${pledgedPct}%` }}
                                  className="h-full bg-[#B7A991] transition-all duration-500"
                                />
                              </div>
                            </div>
                            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-[#49463E]">
                                  <span className="h-2 w-2 rounded-full bg-[#85866B]" />
                                  {formatINR(goal.receivedAmount ?? 0)} {t.receivedLabel}
                                </span>
                                {(goal.pledgedAmount ?? 0) > 0 && (
                                  <span className="inline-flex items-center gap-1.5 text-[#777166]">
                                    <span className="h-2 w-2 rounded-full bg-[#B7A991]" />
                                    {formatINR(goal.pledgedAmount ?? 0)} {t.pledgedLabel}
                                  </span>
                                )}
                              </div>
                              <span className="font-semibold tabular-nums text-[#85866B]">
                                {t.ofTarget} {formatINR(target)}
                              </span>
                            </div>
                          </>
                        ) : (
                          <p className="text-xs font-semibold tabular-nums text-[#85866B]">
                            {t.ofTarget} {formatINR(target)}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Open Goal Info */}
                    {goal.type === "open" && (
                      <div className="mt-3">
                        <p className="text-xs text-[#777166]">{t.openGoalNote}</p>
                        {goal.publicContributorCount !== null &&
                          goal.publicContributorCount > 0 && (
                            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#85866B]">
                              <Users className="h-3.5 w-3.5" />
                              {t.peopleContributed(goal.publicContributorCount)}
                            </p>
                          )}
                      </div>
                    )}

                    {/* Contributors */}
                    {goal.contributors.length > 0 && (
                      <div className="mt-3.5 rounded-2xl border border-[#B7A991]/30 bg-[#FAF7F0] px-3.5 py-2.5">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#777166]">
                          {t.giftedBy}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {goal.contributors.map((c) => (
                            <span
                              key={c.id}
                              className="inline-flex items-center gap-1 rounded-full border border-[#B7A991]/30 bg-white px-2.5 py-0.5 text-xs text-[#49463E]"
                            >
                              <span>{c.name ?? t.aFriend}</span>
                              {c.amount !== null && (
                                <span className="font-semibold text-[#85866B]">
                                  {formatINR(c.amount)}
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
                          className="min-h-[46px] w-full cursor-not-allowed rounded-full border border-[#B7A991]/40 bg-[#EEE7DA] text-xs font-semibold uppercase tracking-wider text-[#777166]"
                        >
                          {t.itemClaimedButton}
                        </button>
                      ) : isClosedFunded || !goal.canClaim ? (
                        <button
                          type="button"
                          disabled
                          className="min-h-[46px] w-full cursor-not-allowed rounded-full border border-[#B7A991]/40 bg-[#EEE7DA] text-xs font-semibold uppercase tracking-wider text-[#777166]"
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
                          className="btn-invite min-h-[46px] w-full rounded-full text-xs font-semibold uppercase tracking-[0.16em]"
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
            <div className="mt-10 rounded-[28px] border border-[#B7A991]/30 bg-[#EEE7DA]/50 p-6">
              <div className="flex items-center gap-2.5">
                <Gift className="h-5 w-5 text-[#85866B]" />
                <h3 className="font-editorial text-xl font-normal text-[#49463E]">
                  {t.alreadyWithUsTitle}
                </h3>
              </div>
              <ul className="mt-4 divide-y divide-[#B7A991]/25 rounded-2xl border border-[#B7A991]/25 bg-white">
                {receivedGifts.map((gift) => (
                  <li
                    key={gift.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                  >
                    <span className="flex items-center gap-2 text-xs font-medium text-[#49463E]">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#85866B]" />
                      <span>{gift.itemName}</span>
                    </span>
                    {gift.givenBy && (
                      <span className="text-xs text-[#777166]">
                        {t.givenByPrefix} {gift.givenBy}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Direct UPI Guarantee */}
          <footer className="mt-10 border-t border-[#B7A991]/30 pt-6 text-center">
            <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7F0] border border-[#85866B]/30 text-[#85866B]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <p className="mt-2 text-xs font-medium text-[#49463E]">
              {t.footerTrust}
            </p>
            <p className="mt-0.5 text-[11px] text-[#777166]">{t.footerSub}</p>
          </footer>
        </section>
      </main>

      {/* ======================================================== */}
      {/* MODALS: Claim Sheet, Add a Song, Event Details           */}
      {/* ======================================================== */}

      {/* Claim / UPI Sheet */}
      <GuestClaimSheet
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
                <Music className="h-5 w-5 text-[#85866B]" />
                <h3 className="font-editorial text-2xl font-normal text-[#49463E]">
                  Add A Song
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSongModal(false)}
                className="rounded-full p-1 text-[#777166] hover:bg-[#EEE7DA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-1.5 text-xs text-[#777166]">
              Request a favorite song to get everyone dancing with {coupleName}.
            </p>

            <form onSubmit={handleSongSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#49463E]">
                  Song Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kala Chashma"
                  value={songTitle}
                  onChange={(e) => setSongTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#B7A991]/40 bg-[#FAF7F0] px-3.5 py-2 text-xs text-[#49463E] focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#49463E]">
                  Artist *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Amar Arshi & Badshah"
                  value={songArtist}
                  onChange={(e) => setSongArtist(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#B7A991]/40 bg-[#FAF7F0] px-3.5 py-2 text-xs text-[#49463E] focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#49463E]">
                  Your Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ananya & Vikram"
                  value={songGuestName}
                  onChange={(e) => setSongGuestName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#B7A991]/40 bg-[#FAF7F0] px-3.5 py-2 text-xs text-[#49463E] focus:bg-white focus:outline-none"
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
                className="rounded-full p-1 text-[#777166] hover:bg-[#EEE7DA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h3 className="font-editorial mt-2 text-2xl font-normal text-[#49463E]">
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
              <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#9A7B1E]">
                {lang === "hi" ? "Pehnaava" : "Dress"}: {viewingEvent.dressCode}
              </p>
            )}

            {viewingEvent.description ? (
              <p className="mt-3 text-xs leading-relaxed text-[#777166]">
                {viewingEvent.description}
              </p>
            ) : (
              <p className="mt-3 text-xs italic text-[#777166]">
                We look forward to celebrating this special moment together with you.
              </p>
            )}

            <div className="mt-5 border-t border-[#B7A991]/30 pt-4">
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
