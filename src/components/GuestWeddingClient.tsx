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
import { formatINR, formatWeddingDate } from "@/lib/format";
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
  TornPaperBlueBottom,
  TornPaperBlueTop,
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
        return <LocationArrivalIcon className="h-6 w-6 text-[#85866B]" />;
      case "ceremony":
        return <VenueChapelIcon className="h-6 w-6 text-[#85866B]" />;
      case "toast":
        return <ToastGlassesIcon className="h-6 w-6 text-[#85866B]" />;
      case "dinner":
        return <DinnerSettingIcon className="h-6 w-6 text-[#85866B]" />;
      case "party":
        return <DiscoBallPartyIcon className="h-6 w-6 text-[#85866B]" />;
      default:
        return <VenueChapelIcon className="h-6 w-6 text-[#85866B]" />;
    }
  }

  // Fallback ceremony & reception data if custom events not specified
  const ceremonyEvent = events.find((e) => e.icon === "ceremony") || {
    time: "16:00",
    title: "Ceremony",
    location: wedding.venueName || "Santa María Chapel",
    description: wedding.venueAddress || "Ronda, Málaga",
  };

  const receptionEvent = events.find((e) => e.icon === "toast" || e.icon === "dinner") || {
    time: "18:30",
    title: "Reception",
    location: wedding.venueName || "Finca La Concepción",
    description: wedding.venueAddress || "Marbella, Málaga",
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#2D2A26] pb-24 text-[#49463E]">
      {/* ======================================================== */}
      {/* FULL-SCREEN MUTED GRAYSCALE BLURRED PHOTOGRAPHIC BG      */}
      {/* ======================================================== */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <img
          src={coverPhoto}
          alt=""
          className="h-full w-full object-cover grayscale brightness-50 contrast-125 blur-md scale-105 animate-subtle-scale"
        />
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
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

      {/* Top Floating Utility Bar (Brand & Language Switcher) */}
      <header className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 rounded-full bg-black/30 px-3.5 py-1.5 backdrop-blur-md transition hover:bg-black/45"
        >
          <span className="font-script text-xl text-[#FAF7F0]">AreOne</span>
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
                ? "bg-[#85866B] text-white"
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
                ? "bg-[#85866B] text-white"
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
          <article className="paper-panel animate-panel-left relative overflow-hidden rounded-[36px] pb-10 transition-shadow">
            {/* 1. Hero Photograph */}
            <div className="relative aspect-[4/4.8] w-full overflow-hidden bg-[#EEE7DA]">
              <img
                src={coverPhoto}
                alt={coupleName}
                className="h-full w-full object-cover object-top"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/35" />

              {/* Invitation Introduction Overlay */}
              <div className="absolute inset-x-0 bottom-6 px-6 text-center text-[#FAF7F0] sm:px-8">
                <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-[#FAF7F0]/85">
                  We&apos;re Getting Married
                </p>

                {/* Expressive Script Names */}
                <h1 className="font-script my-1.5 text-5xl font-normal leading-tight text-white drop-shadow-sm sm:text-6xl">
                  {wedding.partner1Name} & {wedding.partner2Name}
                </h1>

                {/* Refined Serif Wedding Date */}
                <p className="font-editorial text-lg tracking-widest text-[#FAF7F0]/95">
                  {formatWeddingDate(wedding.weddingDate, lang)}
                </p>

                {/* Subtle Botanical Sprig Overlay */}
                <div className="mt-2 flex justify-center text-[#FAF7F0]/65">
                  <span className="text-sm">~««»»~</span>
                </div>
              </div>
            </div>

            {/* Organic Torn Paper Edge Transition */}
            <TornEdgeBottom fillColor="#F5F0E7" className="w-full -mt-5 relative z-10 block" />

            {/* 3. Countdown Section */}
            <div className="px-6 pt-3 pb-6 text-center sm:px-8">
              <div className="grid grid-cols-4 divide-x divide-[#B7A991]/35 border-b border-[#B7A991]/30 pb-6 pt-1 text-center">
                <div className="px-1">
                  <span className="font-editorial block text-3xl font-light tabular-nums text-[#49463E] sm:text-4xl">
                    {timeLeft.days}
                  </span>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#777166]">
                    Days
                  </p>
                </div>
                <div className="px-1">
                  <span className="font-editorial block text-3xl font-light tabular-nums text-[#49463E] sm:text-4xl">
                    {timeLeft.hours}
                  </span>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#777166]">
                    Hours
                  </p>
                </div>
                <div className="px-1">
                  <span className="font-editorial block text-3xl font-light tabular-nums text-[#49463E] sm:text-4xl">
                    {timeLeft.minutes}
                  </span>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#777166]">
                    Minutes
                  </p>
                </div>
                <div className="px-1">
                  <span className="font-editorial block text-3xl font-light tabular-nums text-[#85866B] sm:text-4xl">
                    {timeLeft.seconds}
                  </span>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#777166]">
                    Seconds
                  </p>
                </div>
              </div>

              {/* Delicate Botanical Divider */}
              <div className="my-6 flex justify-center">
                <BotanicalSprig className="w-24 text-[#B7A991]" />
              </div>

              {/* 4. Ceremony Details */}
              <section className="space-y-3 py-2">
                <div className="flex justify-center">
                  <VenueChapelIcon className="h-10 w-10 text-[#85866B]" />
                </div>
                <h2 className="font-editorial text-2xl font-normal text-[#49463E] sm:text-3xl">
                  Ceremony
                </h2>
                <div className="text-xs uppercase tracking-widest text-[#777166]">
                  <span>— {ceremonyEvent.time} —</span>
                </div>
                <p className="font-editorial text-sm font-semibold uppercase tracking-wider text-[#49463E]">
                  {ceremonyEvent.location || "Santa María Chapel"}
                </p>
                <p className="text-xs text-[#777166]">
                  {ceremonyEvent.description || "Ronda, Málaga"}
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setViewingEvent(ceremonyEvent)}
                    className="btn-olive inline-flex items-center rounded-full px-7 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em]"
                  >
                    View Details
                  </button>
                </div>
              </section>

              {/* Divider */}
              <div className="my-6 flex justify-center">
                <BotanicalSprig className="w-24 text-[#B7A991]" />
              </div>

              {/* 5. Reception Details */}
              <section className="space-y-3 py-2">
                <div className="flex justify-center">
                  <ToastGlassesIcon className="h-10 w-10 text-[#85866B]" />
                </div>
                <h2 className="font-editorial text-2xl font-normal text-[#49463E] sm:text-3xl">
                  Reception
                </h2>
                <div className="text-xs uppercase tracking-widest text-[#777166]">
                  <span>— {receptionEvent.time} —</span>
                </div>
                <p className="font-editorial text-sm font-semibold uppercase tracking-wider text-[#49463E]">
                  {receptionEvent.location || "Finca La Concepción"}
                </p>
                <p className="text-xs text-[#777166]">
                  {receptionEvent.description || "Marbella, Málaga"}
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setViewingEvent(receptionEvent)}
                    className="btn-olive inline-flex items-center rounded-full px-7 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em]"
                  >
                    View Details
                  </button>
                </div>
              </section>
            </div>

            {/* 6. Closing Photograph with Torn Deckled Transition */}
            <div className="relative mt-4">
              <TornEdgeTop fillColor="#F5F0E7" className="w-full -mb-5 relative z-10 block rotate-180" />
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
          <article className="paper-panel animate-panel-right relative overflow-hidden rounded-[36px] transition-shadow">
            {/* 1. Monogram & Header */}
            <div className="px-6 pt-8 pb-5 text-center sm:px-8">
              <div className="flex items-center justify-center gap-3">
                <span className="font-script text-4xl text-[#49463E]">AreOne</span>
              </div>
              <div className="mt-1 flex items-center justify-center gap-3 text-xs uppercase tracking-[0.2em] text-[#777166]">
                <span className="text-[#85866B]">🌿</span>
                <span>The Wedding Day</span>
                <span className="text-[#85866B]">🌿</span>
              </div>
              <div className="mx-auto mt-4 h-[1px] w-16 bg-[#B7A991]/40" />

              {/* 2. Event Timeline */}
              <div className="relative mx-auto mt-8 max-w-xs space-y-7 text-left before:absolute before:bottom-3 before:left-[19px] before:top-3 before:w-[1px] before:bg-[#B7A991]/50">
                {events.length > 0 ? (
                  events.map((evt) => (
                    <div key={evt.id} className="relative flex items-center gap-5 pl-1">
                      <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#B7A991]/40 bg-[#FAF7F0] shadow-xs">
                        {getTimelineIcon(evt.icon)}
                      </div>
                      <div className="flex-1">
                        <span className="font-editorial text-sm font-semibold tabular-nums text-[#85866B]">
                          {evt.time}
                        </span>
                        <p className="text-xs font-medium uppercase tracking-wider text-[#49463E]">
                          {evt.title}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="relative flex items-center gap-5 pl-1">
                      <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#B7A991]/40 bg-[#FAF7F0] shadow-xs">
                        <LocationArrivalIcon className="h-6 w-6 text-[#85866B]" />
                      </div>
                      <div>
                        <span className="font-editorial text-sm font-semibold tabular-nums text-[#85866B]">15:00</span>
                        <p className="text-xs font-medium uppercase tracking-wider text-[#49463E]">Location arrival</p>
                      </div>
                    </div>
                    <div className="relative flex items-center gap-5 pl-1">
                      <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#B7A991]/40 bg-[#FAF7F0] shadow-xs">
                        <VenueChapelIcon className="h-6 w-6 text-[#85866B]" />
                      </div>
                      <div>
                        <span className="font-editorial text-sm font-semibold tabular-nums text-[#85866B]">16:00</span>
                        <p className="text-xs font-medium uppercase tracking-wider text-[#49463E]">Ceremony</p>
                      </div>
                    </div>
                    <div className="relative flex items-center gap-5 pl-1">
                      <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#B7A991]/40 bg-[#FAF7F0] shadow-xs">
                        <ToastGlassesIcon className="h-6 w-6 text-[#85866B]" />
                      </div>
                      <div>
                        <span className="font-editorial text-sm font-semibold tabular-nums text-[#85866B]">17:00</span>
                        <p className="text-xs font-medium uppercase tracking-wider text-[#49463E]">Toast</p>
                      </div>
                    </div>
                    <div className="relative flex items-center gap-5 pl-1">
                      <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#B7A991]/40 bg-[#FAF7F0] shadow-xs">
                        <DinnerSettingIcon className="h-6 w-6 text-[#85866B]" />
                      </div>
                      <div>
                        <span className="font-editorial text-sm font-semibold tabular-nums text-[#85866B]">18:30</span>
                        <p className="text-xs font-medium uppercase tracking-wider text-[#49463E]">Dinner</p>
                      </div>
                    </div>
                    <div className="relative flex items-center gap-5 pl-1">
                      <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#B7A991]/40 bg-[#FAF7F0] shadow-xs">
                        <DiscoBallPartyIcon className="h-6 w-6 text-[#85866B]" />
                      </div>
                      <div>
                        <span className="font-editorial text-sm font-semibold tabular-nums text-[#85866B]">21:00</span>
                        <p className="text-xs font-medium uppercase tracking-wider text-[#49463E]">Party</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 3. Embedded Joyful Couple Photograph with Torn Edges */}
            <div className="relative my-4">
              <TornEdgeTop fillColor="#F5F0E7" className="w-full -mb-5 relative z-10 block rotate-180" />
              <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#EEE7DA]">
                <img
                  src={secondPhoto}
                  alt="Couple laughing"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <TornEdgeBottom fillColor="#F5F0E7" className="w-full -mt-5 relative z-10 block" />
            </div>

            {/* 4. Social Sharing Section (Dusty Blue Paper Panel) */}
            <div className="relative mx-4 my-6 sm:mx-6">
              <TornPaperBlueTop className="w-full -mb-3 relative z-10 block" />
              <div className="rounded-[28px] bg-[#DDE5EB] px-6 py-7 text-center text-[#4D6273] shadow-xs">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#4D6273]/20 bg-white/80 shadow-xs">
                  <Camera className="h-5 w-5 text-[#4D6273]" />
                </div>
                <h3 className="font-editorial mt-3 text-lg uppercase tracking-[0.2em] text-[#4D6273]">
                  Share The Love
                </h3>
                <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-[#4D6273]/85">
                  Help us capture our special day by sharing your photos and stories.
                </p>

                <div className="mt-4 flex flex-col items-center gap-2.5">
                  {wedding.driveUrl && (
                    <a
                      href={wedding.driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-olive inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold tracking-wider"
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
                        ? "inline-flex items-center gap-2 rounded-full border border-[#4D6273]/30 bg-white/60 px-5 py-2 text-[11px] font-semibold tracking-wider text-[#4D6273] transition hover:bg-white/85"
                        : "btn-olive inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold tracking-wider"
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
              <TornPaperBlueBottom className="w-full -mt-3 relative z-10 block rotate-180" />
            </div>

            {/* 5. Wedding Playlist Section */}
            {wedding.showPlaylist !== false && (
            <div className="px-6 py-6 text-center sm:px-8">
              <div className="flex justify-center">
                <MusicNoteIllustration className="h-10 w-10 text-[#85866B]" />
              </div>
              <h3 className="font-editorial mt-2 text-xl uppercase tracking-[0.2em] text-[#49463E]">
                Our Wedding Playlist
              </h3>
              <p className="mx-auto mt-1 max-w-xs text-xs text-[#777166]">
                Add a song to get us dancing all night long!
              </p>

              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAddSongModal(true)}
                  className="btn-olive inline-flex items-center gap-1.5 rounded-full px-7 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add A Song
                </button>
              </div>

              {/* Guest song requests list if present */}
              {songs.length > 0 && (
                <div className="mt-6 border-t border-[#B7A991]/30 pt-4 text-left">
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
              <div className="border-t border-[#B7A991]/35 pt-6">
                <div className="flex items-center justify-center gap-3">
                  <span className="font-script text-3xl text-[#49463E]">AreOne</span>
                  <span className="text-[#85866B]">««»»</span>
                </div>
              </div>
            </div>
          </article>
        </div>

        {/* ======================================================== */}
        {/* SHAGUN REGISTRY & MEANINGFUL GOALS (Preserved Backend)   */}
        {/* ======================================================== */}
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
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {goals.map((goal) => {
              const isItemTaken =
                goal.type === "item" && goal.displayStatus === "claimed";
              const isClosedFunded =
                goal.type === "contribution" &&
                goal.displayStatus === "funded" &&
                !goal.allowOverfund;

              const target = goal.targetAmount ?? 0;
              const receivedPct =
                target > 0 ? Math.min(100, (goal.receivedAmount / target) * 100) : 0;
              const pledgedPct =
                target > 0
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

                    {/* Contribution Progress */}
                    {goal.type === "contribution" && target > 0 && (
                      <div className="mt-4 space-y-2 rounded-2xl bg-[#EEE7DA]/50 p-3.5 border border-[#B7A991]/25">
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
                              {formatINR(goal.receivedAmount)} {t.receivedLabel}
                            </span>
                            {goal.pledgedAmount > 0 && (
                              <span className="inline-flex items-center gap-1.5 text-[#777166]">
                                <span className="h-2 w-2 rounded-full bg-[#B7A991]" />
                                {formatINR(goal.pledgedAmount)} {t.pledgedLabel}
                              </span>
                            )}
                          </div>
                          <span className="font-semibold tabular-nums text-[#85866B]">
                            {t.ofTarget} {formatINR(target)}
                          </span>
                        </div>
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
                          {wedding.isPaused ? t.pausedTitle : t.goalFundedButton}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedGoal(goal)}
                          className="btn-olive min-h-[46px] w-full rounded-full text-xs font-semibold uppercase tracking-[0.16em]"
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
                  placeholder="e.g. Can't Take My Eyes Off You"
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
                  placeholder="e.g. Frankie Valli"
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
              <span className="font-editorial text-lg font-semibold tabular-nums text-[#85866B]">
                {viewingEvent.time}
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

            {viewingEvent.location && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#85866B]">
                <MapPin className="h-4 w-4" />
                {viewingEvent.location}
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
