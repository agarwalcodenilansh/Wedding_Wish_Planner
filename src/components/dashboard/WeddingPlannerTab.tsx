"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  Disc3,
  GlassWater,
  Heart,
  MapPin,
  Music,
  Palette,
  PartyPopper,
  Plus,
  Sparkles,
  Trash2,
  Utensils,
} from "lucide-react";
import { formatIndianDate, formatTime12h } from "@/lib/format";
import type {
  DashboardChecklistItem,
  DashboardEvent,
  DashboardSong,
  DashboardWedding,
} from "./types";

interface Props {
  wedding: DashboardWedding;
  events?: DashboardEvent[];
  checklist?: DashboardChecklistItem[];
  songs?: DashboardSong[];
  onRefresh: () => Promise<void>;
}

export function WeddingPlannerTab({
  wedding,
  events = [],
  checklist = [],
  songs = [],
  onRefresh,
}: Props) {
  const [activeSection, setActiveSection] = useState<
    "timeline" | "checklist" | "music" | "venue"
  >("timeline");

  // Countdown state
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    function calculateCountdown() {
      const target = new Date(wedding.weddingDate).getTime();
      const now = new Date().getTime();
      const difference = target - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      });
    }

    calculateCountdown();
    const interval = setInterval(calculateCountdown, 1000);
    return () => clearInterval(interval);
  }, [wedding.weddingDate]);

  // Checklist toggle
  async function toggleChecklist(item: DashboardChecklistItem) {
    try {
      const res = await fetch(`/api/weddings/${wedding.id}/checklist`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId: item.id,
          completed: !item.completed,
        }),
      });
      if (res.ok) await onRefresh();
    } catch (err) {
      console.error(err);
    }
  }

  // Add Task
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("general");
  const [isAddingTask, setIsAddingTask] = useState(false);

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      const res = await fetch(`/api/weddings/${wedding.id}/checklist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTaskTitle.trim(),
          category: newTaskCategory,
        }),
      });
      if (res.ok) {
        setNewTaskTitle("");
        setIsAddingTask(false);
        await onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Add Event
  const [newEventTime, setNewEventTime] = useState("");
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventLocation, setNewEventLocation] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [newEventVenueAddress, setNewEventVenueAddress] = useState("");
  const [newEventMapUrl, setNewEventMapUrl] = useState("");
  const [newEventDressCode, setNewEventDressCode] = useState("");
  const [newEventIcon, setNewEventIcon] = useState("ceremony");
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);

  function resetEventForm() {
    setNewEventTime("");
    setNewEventTitle("");
    setNewEventLocation("");
    setNewEventDate("");
    setNewEventVenueAddress("");
    setNewEventMapUrl("");
    setNewEventDressCode("");
    setEditingEventId(null);
    setIsAddingEvent(false);
  }

  function startEditEvent(evt: DashboardEvent) {
    setEditingEventId(evt.id);
    setNewEventTime(evt.time);
    setNewEventTitle(evt.title);
    setNewEventLocation(evt.location || "");
    setNewEventDate(evt.eventDate || "");
    setNewEventVenueAddress(evt.venueAddress || "");
    setNewEventMapUrl(evt.mapUrl || "");
    setNewEventDressCode(evt.dressCode || "");
    setNewEventIcon(evt.icon || "ceremony");
    setIsAddingEvent(true);
  }

  async function handleAddEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!newEventTime.trim() || !newEventTitle.trim()) return;
    try {
      const payload = {
        time: newEventTime.trim(),
        title: newEventTitle.trim(),
        location: newEventLocation.trim(),
        eventDate: newEventDate || null,
        venueAddress: newEventVenueAddress.trim() || null,
        mapUrl: newEventMapUrl.trim() || null,
        dressCode: newEventDressCode.trim() || null,
        icon: newEventIcon,
      };
      const res = await fetch(`/api/weddings/${wedding.id}/events`, {
        method: editingEventId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingEventId ? { eventId: editingEventId, ...payload } : payload
        ),
      });
      if (res.ok) {
        resetEventForm();
        await onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Delete Event
  async function handleDeleteEvent(eventId: string, title?: string) {
    if (
      !confirm(
        `Remove ${title ? `"${title}"` : "this event"} from your timeline?\n\nAll guest RSVPs for this function will also be permanently deleted. This cannot be undone.`
      )
    )
      return;
    try {
      const res = await fetch(
        `/api/weddings/${wedding.id}/events?eventId=${encodeURIComponent(eventId)}`,
        { method: "DELETE" }
      );
      if (res.ok) await onRefresh();
    } catch (err) {
      console.error(err);
    }
  }

  // Add Song
  const [newSongTitle, setNewSongTitle] = useState("");
  const [newSongArtist, setNewSongArtist] = useState("");
  const [isAddingSong, setIsAddingSong] = useState(false);

  async function handleAddSong(e: React.FormEvent) {
    e.preventDefault();
    if (!newSongTitle.trim() || !newSongArtist.trim()) return;
    try {
      const res = await fetch(`/api/weddings/${wedding.id}/songs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newSongTitle.trim(),
          artist: newSongArtist.trim(),
          requestedBy: "Couple",
        }),
      });
      if (res.ok) {
        setNewSongTitle("");
        setNewSongArtist("");
        setIsAddingSong(false);
        await onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Delete Song
  async function handleDeleteSong(songId: string) {
    try {
      const res = await fetch(
        `/api/weddings/${wedding.id}/songs?songId=${encodeURIComponent(songId)}`,
        { method: "DELETE" }
      );
      if (res.ok) await onRefresh();
    } catch (err) {
      console.error(err);
    }
  }

  // Hashtag & Venue edit
  const [hashtag, setHashtag] = useState(wedding.hashtag || "");
  const [venueName, setVenueName] = useState(wedding.venueName || "");
  const [venueAddress, setVenueAddress] = useState(wedding.venueAddress || "");
  const [savingVenue, setSavingVenue] = useState(false);
  const [venueSaved, setVenueSaved] = useState(false);

  async function handleSaveVenue(e: React.FormEvent) {
    e.preventDefault();
    setSavingVenue(true);
    try {
      const res = await fetch(`/api/weddings/${wedding.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hashtag: hashtag.replace(/^#/, "").trim(),
          venueName: venueName.trim(),
          venueAddress: venueAddress.trim(),
        }),
      });
      if (res.ok) {
        setVenueSaved(true);
        setTimeout(() => setVenueSaved(false), 2500);
        await onRefresh();
      }
    } finally {
      setSavingVenue(false);
    }
  }

  const completedTasks = checklist.filter((c) => c.completed).length;
  const totalTasks = checklist.length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  function getEventIcon(icon: string) {
    switch (icon) {
      case "arrival":
        return <Compass className="h-5 w-5 text-[#B7A991]" />;
      case "ceremony":
        return <Sparkles className="h-5 w-5 text-[#B7A991]" />;
      case "toast":
        return <GlassWater className="h-5 w-5 text-[#B7A991]" />;
      case "dinner":
        return <Utensils className="h-5 w-5 text-[#B7A991]" />;
      case "party":
        return <PartyPopper className="h-5 w-5 text-[#B7A991]" />;
      case "music":
        return <Music className="h-5 w-5 text-[#B7A991]" />;
      default:
        return <Sparkles className="h-5 w-5 text-[#B7A991]" />;
    }
  }

  return (
    <div className="space-y-6">
      {/* Planner Studio entry */}
      <Link
        href="/couple/planner"
        className="group flex flex-col gap-4 rounded-[28px] border border-[#B7A991]/40 bg-[#FAF7F0]/[0.08] p-5 transition hover:border-[#85866B]/60 sm:flex-row sm:items-center sm:justify-between sm:p-6"
      >
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#B7A991]/45 bg-[#FAF7F0]/[0.05] text-[#B7A991]">
            <Palette className="h-5 w-5" strokeWidth={1.7} />
          </span>
          <div>
            <p className="invite-eyebrow text-[#B7A991]">Planner studio</p>
            <p className="font-editorial mt-1 text-xl leading-snug text-[#FAF7F0]">
              Design your invitation, see it live.
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#EEE7DA]/70">
              Photo, names, ceremonies, the day-of timeline, Drive photo uploads and
              playlist — one split-screen editor with a live guest preview.
            </p>
          </div>
        </div>
        <span className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#85866B] px-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition group-hover:bg-[#696B55]">
          Open studio
          <ArrowRight className="h-4 w-4" />
        </span>
      </Link>

      {/* Editorial Countdown Banner Card */}
      <section className="relative overflow-hidden rounded-[32px] border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-6 shadow-xs sm:p-8">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F0]/[0.06] px-3.5 py-1 text-xs font-semibold text-[#CFD0B8]">
              <Sparkles className="h-3.5 w-3.5 text-[#B7A991]" />
              Wedding Day Planner & Itinerary
            </div>
            <h2 className="font-editorial mt-3 text-3xl font-semibold text-[#FAF7F0] sm:text-4xl">
              Countdown to Forever
            </h2>
            <p className="mt-1 text-sm text-[#EEE7DA]/70">
              {wedding.partner1Name} & {wedding.partner2Name} · {wedding.weddingDate}
            </p>
          </div>

          {/* Elegant 4-Box Ticker */}
          <div className="grid grid-cols-4 gap-2 rounded-2xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-3 text-center sm:gap-4 sm:p-4">
            <div className="px-2">
              <span className="font-editorial text-2xl font-bold tabular-nums text-[#FAF7F0] sm:text-3xl">
                {timeLeft.days}
              </span>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#EEE7DA]/70">
                Days
              </p>
            </div>
            <div className="border-l border-[#FAF7F0]/12 px-2">
              <span className="font-editorial text-2xl font-bold tabular-nums text-[#FAF7F0] sm:text-3xl">
                {timeLeft.hours}
              </span>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#EEE7DA]/70">
                Hours
              </p>
            </div>
            <div className="border-l border-[#FAF7F0]/12 px-2">
              <span className="font-editorial text-2xl font-bold tabular-nums text-[#FAF7F0] sm:text-3xl">
                {timeLeft.minutes}
              </span>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#EEE7DA]/70">
                Mins
              </p>
            </div>
            <div className="border-l border-[#FAF7F0]/12 px-2">
              <span className="font-editorial text-2xl font-bold tabular-nums text-[#B7A991] sm:text-3xl">
                {timeLeft.seconds}
              </span>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#EEE7DA]/70">
                Secs
              </p>
            </div>
          </div>
        </div>

        {/* Milestone Progress Bar */}
        <div className="mt-6 border-t border-[#FAF7F0]/12 pt-5">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[#EEE7DA]/65">
              Planning Checklist: {completedTasks} of {totalTasks} milestones completed
            </span>
            <span className="font-semibold text-[#B7A991]">{progressPercent}% ready</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#FAF7F0]/[0.07]">
            <div
              className="h-full rounded-full bg-[#85866B] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#FAF7F0]/12 pb-2">
        {[
          { id: "timeline", label: "Day-of Timeline", count: events.length },
          { id: "checklist", label: "Checklist", count: `${completedTasks}/${totalTasks}` },
          { id: "music", label: "Wedding Playlist", count: songs.length },
          { id: "venue", label: "Venue & Hashtag", count: null },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSection(tab.id as typeof activeSection)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeSection === tab.id
                ? "bg-[#85866B] text-white shadow-xs"
                : "bg-[#FAF7F0]/[0.05] text-[#EEE7DA]/70 hover:bg-[#FAF7F0]/[0.12] hover:text-[#FAF7F0]"
            }`}
          >
            <span>{tab.label}</span>
            {tab.count !== null && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeSection === tab.id ? "bg-white/20 text-white" : "bg-[#FAF7F0]/[0.06] text-[#CFD0B8]"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* 1. TIMELINE SECTION */}
      {activeSection === "timeline" && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-editorial text-2xl font-semibold text-[#FAF7F0]">
                The Wedding Day Schedule
              </h3>
              <p className="text-xs text-[#EEE7DA]/70">
                These events appear directly on your guest wedding page with elegant olive badges.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAddingEvent(!isAddingEvent)}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#85866B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#696B55]"
            >
              <Plus className="h-4 w-4" />
              Add Event
            </button>
          </div>

          {/* Add Event Form */}
          {isAddingEvent && (
            <form
              onSubmit={handleAddEvent}
              className="rounded-3xl border border-[#B7A991] bg-[#FAF7F0]/[0.08] p-5 space-y-3"
            >
              <h4 className="text-sm font-bold text-[#FAF7F0]">{editingEventId ? "Function edit karo" : "Naya function add karo (haldi, mehndi, sangeet…)"}</h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="Time (e.g. 16:30)"
                  value={newEventTime}
                  onChange={(e) => setNewEventTime(e.target.value)}
                  className="rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] px-3.5 py-2 text-sm text-[#FAF7F0]"
                  required
                />
                <input
                  type="text"
                  placeholder="Event Title (e.g. Shaadi / Haldi)"
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  className="rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] px-3.5 py-2 text-sm text-[#FAF7F0]"
                  required
                />
                <input
                  type="text"
                  placeholder="Location (e.g. Shree Vatika Lawns)"
                  value={newEventLocation}
                  onChange={(e) => setNewEventLocation(e.target.value)}
                  className="rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] px-3.5 py-2 text-sm text-[#FAF7F0]"
                />
                <label className="text-xs text-[#EEE7DA]/70">
                  Function ki date (DD/MM/YYYY)
                  <input
                    type="date"
                    lang="en-IN"
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] px-3.5 py-2 text-sm text-[#FAF7F0] [color-scheme:dark]"
                  />
                </label>
                <input
                  type="text"
                  placeholder="Poora pata (venue address)"
                  value={newEventVenueAddress}
                  onChange={(e) => setNewEventVenueAddress(e.target.value)}
                  className="rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] px-3.5 py-2 text-sm text-[#FAF7F0] sm:self-end"
                />
                <input
                  type="url"
                  placeholder="Google Maps link"
                  value={newEventMapUrl}
                  onChange={(e) => setNewEventMapUrl(e.target.value)}
                  className="rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] px-3.5 py-2 text-sm text-[#FAF7F0] sm:self-end"
                />
                <input
                  type="text"
                  placeholder="Dress code (e.g. Peela / ethnic)"
                  value={newEventDressCode}
                  onChange={(e) => setNewEventDressCode(e.target.value)}
                  className="rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] px-3.5 py-2 text-sm text-[#FAF7F0]"
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#EEE7DA]/70">Icon:</span>
                  {["arrival", "ceremony", "toast", "dinner", "party", "music"].map((iconKey) => (
                    <button
                      key={iconKey}
                      type="button"
                      onClick={() => setNewEventIcon(iconKey)}
                      className={`rounded-lg px-2 py-1 capitalize ${
                        newEventIcon === iconKey
                          ? "bg-[#85866B] text-white"
                          : "bg-[#FAF7F0]/[0.05] text-[#EEE7DA]/70 border border-[#FAF7F0]/12"
                      }`}
                    >
                      {iconKey}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={resetEventForm}
                    className="rounded-xl px-3 py-1.5 text-xs text-[#EEE7DA]/70 hover:bg-[#FAF7F0]/[0.12]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#85866B] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#696B55]"
                  >
                    {editingEventId ? "Changes save karo" : "Save Event"}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Timeline List */}
          <div className="relative rounded-3xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-6 shadow-xs">
            {events.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#EEE7DA]/70">
                No events added yet. Tap &ldquo;Add Event&rdquo; to build your wedding day itinerary.
              </p>
            ) : (
              <div className="relative space-y-6 before:absolute before:bottom-3 before:left-[19px] before:top-3 before:w-0.5 before:bg-[#FAF7F0]/20">
                {events.map((evt) => (
                  <div key={evt.id} className="relative flex items-start gap-4 pl-1">
                    <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#FAF7F0]/[0.06] shadow-xs">
                      {getEventIcon(evt.icon)}
                    </div>
                    <div className="flex-1 rounded-2xl border border-[#FAF7F0]/10 bg-[#FAF7F0]/[0.05] p-4 transition hover:border-[#85866B]/40">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-editorial text-lg font-bold text-[#B7A991]">
                          {evt.eventDate ? `${formatIndianDate(evt.eventDate)} · ` : ""}
                          {formatTime12h(evt.time)}
                        </span>
                        <span className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => startEditEvent(evt)}
                          className="text-xs font-semibold text-[#B7A991] hover:text-[#FAF7F0]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvent(evt.id, evt.title)}
                          title="Remove event"
                          className="text-[#EEE7DA]/70 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        </span>
                      </div>
                      <h4 className="mt-1 text-base font-bold text-[#FAF7F0]">{evt.title}</h4>
                      {evt.location && (
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-[#EEE7DA]/70">
                          <MapPin className="h-3.5 w-3.5 text-[#B7A991]" />
                          {evt.location}
                        </p>
                      )}
                      {evt.venueAddress && (
                        <p className="mt-1 text-xs text-[#EEE7DA]/70">{evt.venueAddress}</p>
                      )}
                      {(evt.dressCode || evt.mapUrl) && (
                        <p className="mt-1 text-xs text-[#EEE7DA]/70">
                          {evt.dressCode ? `Dress code: ${evt.dressCode}` : ""}
                          {evt.dressCode && evt.mapUrl ? " · " : ""}
                          {evt.mapUrl && (
                            <a href={evt.mapUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#B7A991] underline">
                              Map link
                            </a>
                          )}
                        </p>
                      )}
                      {evt.description && (
                        <p className="mt-1.5 text-xs leading-relaxed text-[#EEE7DA]/65">
                          {evt.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. CHECKLIST SECTION */}
      {activeSection === "checklist" && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-editorial text-2xl font-semibold text-[#FAF7F0]">
                Wedding Planning Milestones
              </h3>
              <p className="text-xs text-[#EEE7DA]/70">
                Keep stress at bay with your personalized wedding preparation task checklist.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAddingTask(!isAddingTask)}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#85866B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#696B55]"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </button>
          </div>

          {isAddingTask && (
            <form
              onSubmit={handleAddTask}
              className="rounded-3xl border border-[#B7A991] bg-[#FAF7F0]/[0.08] p-5 space-y-3"
            >
              <h4 className="text-sm font-bold text-[#FAF7F0]">Add Planning Task</h4>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  placeholder="Task title (e.g. Finalize bridal henna artist)"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="flex-1 rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] px-3.5 py-2 text-sm text-[#FAF7F0]"
                  required
                />
                <select
                  value={newTaskCategory}
                  onChange={(e) => setNewTaskCategory(e.target.value)}
                  className="rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] px-3 py-2 text-xs text-[#FAF7F0]"
                >
                  <option value="general">General</option>
                  <option value="venue">Venue & Decor</option>
                  <option value="invites">Invites & QR</option>
                  <option value="vendor">Catering & Photo</option>
                  <option value="attire">Outfits & Beauty</option>
                  <option value="music">Music & DJ</option>
                </select>
                <button
                  type="submit"
                  className="rounded-xl bg-[#85866B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#696B55]"
                >
                  Add Milestone
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-[#FAF7F0]/10 rounded-3xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] shadow-xs">
            {checklist.map((item) => (
              <div
                key={item.id}
                onClick={() => toggleChecklist(item)}
                className="flex cursor-pointer items-center justify-between p-4 transition hover:bg-[#FAF7F0]/[0.12]"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-6 w-6 items-center justify-center text-[#B7A991]">
                    {item.completed ? (
                      <CheckCircle2 className="h-5 w-5 fill-[#85866B] text-white" />
                    ) : (
                      <Circle className="h-5 w-5 text-[#B7A991]" />
                    )}
                  </span>
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        item.completed ? "text-[#EEE7DA]/70 line-through" : "text-[#FAF7F0]"
                      }`}
                    >
                      {item.title}
                    </p>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#EEE7DA]/70">
                      {item.category} {item.dueDate && `· ${item.dueDate}`}
                    </span>
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    item.completed
                      ? "bg-[#FAF7F0]/[0.06] text-[#CFD0B8]"
                      : "bg-[#FAF7F0]/[0.07] text-[#EEE7DA]/70"
                  }`}
                >
                  {item.completed ? "Done" : "Pending"}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. WEDDING PLAYLIST */}
      {activeSection === "music" && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-editorial text-2xl font-semibold text-[#FAF7F0]">
                Our Wedding Playlist
              </h3>
              <p className="text-xs text-[#EEE7DA]/70">
                Guest-requested songs & couple favorites to get everyone dancing all night long.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAddingSong(!isAddingSong)}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#85866B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#696B55]"
            >
              <Plus className="h-4 w-4" />
              Add Track
            </button>
          </div>

          {isAddingSong && (
            <form
              onSubmit={handleAddSong}
              className="rounded-3xl border border-[#B7A991] bg-[#FAF7F0]/[0.08] p-5 space-y-3"
            >
              <h4 className="text-sm font-bold text-[#FAF7F0]">Add Track to Playlist</h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Song Title (e.g. Kasoor)"
                  value={newSongTitle}
                  onChange={(e) => setNewSongTitle(e.target.value)}
                  className="rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] px-3.5 py-2 text-sm text-[#FAF7F0]"
                  required
                />
                <input
                  type="text"
                  placeholder="Artist (e.g. Prateek Kuhad)"
                  value={newSongArtist}
                  onChange={(e) => setNewSongArtist(e.target.value)}
                  className="rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] px-3.5 py-2 text-sm text-[#FAF7F0]"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingSong(false)}
                  className="rounded-xl px-3 py-1.5 text-xs text-[#EEE7DA]/70 hover:bg-[#FAF7F0]/[0.12]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#85866B] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#696B55]"
                >
                  Save Song
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {songs.map((song) => (
              <div
                key={song.id}
                className="flex items-center justify-between rounded-2xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-4 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FAF7F0]/[0.06] text-[#B7A991]">
                    <Disc3 className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#FAF7F0]">{song.title}</p>
                    <p className="text-xs text-[#EEE7DA]/70">{song.artist}</p>
                    {song.requestedBy && (
                      <p className="text-[11px] text-[#EEE7DA]/50">
                        Suggested by {song.requestedBy}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#FAF7F0]/[0.05] px-2.5 py-1 text-xs font-bold tabular-nums text-[#B7A991]">
                    ★ {song.votes}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteSong(song.id)}
                    className="text-[#EEE7DA]/70 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. VENUE & HASHTAG SETUP */}
      {activeSection === "venue" && (
        <section className="rounded-3xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-6 shadow-xs sm:p-8">
          <h3 className="font-editorial text-2xl font-semibold text-[#FAF7F0]">
            Venue Details & Social Sharing
          </h3>
          <p className="mt-1 text-xs text-[#EEE7DA]/70">
            These details help guests navigate to your venue and tag your official wedding photos.
          </p>

          <form onSubmit={handleSaveVenue} className="mt-6 space-y-4 max-w-xl">
            <div>
              <label className="block text-xs font-semibold text-[#EEE7DA]/65">
                Official Wedding Hashtag
              </label>
              <div className="relative mt-1.5">
                <span className="absolute left-3.5 top-2.5 text-sm font-bold text-[#EEE7DA]/70">
                  #
                </span>
                <input
                  type="text"
                  placeholder="PriyaAndRohan"
                  value={hashtag}
                  onChange={(e) => setHashtag(e.target.value)}
                  className="w-full rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] py-2 pl-8 pr-3 text-sm text-[#FAF7F0] focus:bg-[#FAF7F0]/[0.05] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#EEE7DA]/65">Venue Name</label>
              <input
                type="text"
                placeholder="e.g. Shree Vatika Lawns, Jaipur"
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] px-3.5 py-2 text-sm text-[#FAF7F0] focus:bg-[#FAF7F0]/[0.05] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#EEE7DA]/65">
                Venue Address & Directions
              </label>
              <textarea
                rows={2}
                placeholder="Full address, landmark, or navigation directions for guests"
                value={venueAddress}
                onChange={(e) => setVenueAddress(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] px-3.5 py-2 text-sm text-[#FAF7F0] focus:bg-[#FAF7F0]/[0.05] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={savingVenue}
                className="rounded-xl bg-[#85866B] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#696B55]"
              >
                {savingVenue ? "Saving..." : "Save Details"}
              </button>
              {venueSaved && (
                <span className="text-xs font-semibold text-[#CFD0B8]">
                  ✓ Saved successfully!
                </span>
              )}
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
