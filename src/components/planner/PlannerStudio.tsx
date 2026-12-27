"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  Check,
  Compass,
  Disc3,
  Eye,
  GlassWater,
  Hash,
  ImagePlus,
  Link2,
  MapPin,
  Music,
  PartyPopper,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Utensils,
  X,
} from "lucide-react";
import { formatINR, formatWeddingDate, MAX_WEDDING_PHOTOS } from "@/lib/format";
import { compressFileToDataUrl } from "@/components/ImagePicker";

export interface StudioEvent {
  id: string;
  time: string;
  title: string;
  location: string | null;
  description: string | null;
  icon: string;
  sortOrder: number;
}

export interface StudioSong {
  id: string;
  title: string;
  artist: string;
  requestedBy: string | null;
  votes: number;
}

export interface StudioGoal {
  id: string;
  title: string;
  description: string;
  image: string | null;
  type: string;
  targetAmount: number | null;
}

export interface StudioWedding {
  id: string;
  slug: string;
  partner1Name: string;
  partner2Name: string;
  weddingDate: string;
  story: string;
  coverImage: string | null;
  photos: string[];
  hashtag: string | null;
  driveUrl: string | null;
  showPlaylist: boolean;
  cardTemplateId?: string | null;
}

const inputClass =
  "w-full rounded-xl border border-[#FAF7F0]/15 bg-[#FAF7F0]/[0.05] px-3.5 py-2.5 text-sm text-[#FAF7F0] placeholder:text-[#EEE7DA]/35 transition focus:border-[#B7A991]/60 focus:bg-[#FAF7F0]/[0.08] focus:outline-none [color-scheme:dark]";
const labelClass =
  "mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#EEE7DA]/60";
const savedClass =
  "inline-flex items-center gap-1.5 text-xs font-medium text-[#A9BC96]";
const errorClass = "text-xs font-medium text-[#E3A08F]";

const EVENT_ICON_OPTIONS = [
  { value: "arrival", label: "Arrival" },
  { value: "ceremony", label: "Ceremony" },
  { value: "toast", label: "Toast" },
  { value: "dinner", label: "Dinner" },
  { value: "party", label: "Party" },
  { value: "music", label: "Music" },
] as const;

function EventGlyph({ icon, className }: { icon: string; className?: string }) {
  const map = {
    arrival: Compass,
    ceremony: Sparkles,
    toast: GlassWater,
    dinner: Utensils,
    party: PartyPopper,
    music: Music,
  } as const;
  const Icon = map[icon as keyof typeof map] ?? Sparkles;
  return <Icon className={className} strokeWidth={1.7} />;
}

function sortEvents(list: StudioEvent[]) {
  return [...list].sort(
    (a, b) => a.time.localeCompare(b.time) || a.sortOrder - b.sortOrder
  );
}

function goalTypeLabel(type: string) {
  if (type === "item") return "Single gift";
  if (type === "open") return "Open blessing";
  return "Shared goal";
}

export function PlannerStudio({
  wedding,
  initialEvents,
  initialSongs,
  goals,
}: {
  wedding: StudioWedding;
  initialEvents: StudioEvent[];
  initialSongs: StudioSong[];
  goals: StudioGoal[];
}) {
  const router = useRouter();
  const [partner1Name, setPartner1Name] = useState(wedding.partner1Name);
  const [partner2Name, setPartner2Name] = useState(wedding.partner2Name);
  const [weddingDate, setWeddingDate] = useState(wedding.weddingDate);
  const [photos, setPhotos] = useState<string[]>(() => {
    const initial = wedding.photos?.length
      ? wedding.photos
      : wedding.coverImage
        ? [wedding.coverImage]
        : [];
    return initial.slice(0, MAX_WEDDING_PHOTOS);
  });
  const coverImage = photos[0] ?? null;
  const [events, setEvents] = useState<StudioEvent[]>(initialEvents);
  const [driveUrl, setDriveUrl] = useState(wedding.driveUrl ?? "");
  const [showPlaylist, setShowPlaylist] = useState(wedding.showPlaylist !== false);

  const [readingPhotos, setReadingPhotos] = useState(false);
  const [invitationDirty, setInvitationDirty] = useState(false);
  const [invitationState, setInvitationState] = useState<"idle" | "saving" | "saved">("idle");
  const [invitationError, setInvitationError] = useState<string | null>(null);

  const [dirtyEventIds, setDirtyEventIds] = useState<string[]>([]);
  const [timelineState, setTimelineState] = useState<"idle" | "saving" | "saved">("idle");
  const [timelineError, setTimelineError] = useState<string | null>(null);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [addingEvent, setAddingEvent] = useState(false);
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null);
  const [newEvent, setNewEvent] = useState({
    time: "",
    title: "",
    location: "",
    icon: "ceremony",
  });

  const [driveState, setDriveState] = useState<"idle" | "saving" | "saved">("idle");
  const [driveError, setDriveError] = useState<string | null>(null);

  const [playlistSaving, setPlaylistSaving] = useState(false);
  const [playlistError, setPlaylistError] = useState<string | null>(null);

  const photosInputRef = useRef<HTMLInputElement | null>(null);

  const hashtag = (wedding.hashtag || `${partner1Name || "The"}And${partner2Name || "Couple"}`)
    .replace(/^#/, "")
    .replace(/\s+/g, "");
  const driveDirty = driveUrl.trim() !== (wedding.driveUrl ?? "");
  const hasUnsavedEdits =
    invitationDirty || dirtyEventIds.length > 0 || driveDirty;

  async function patchWedding(payload: Record<string, unknown>) {
    const res = await fetch(`/api/weddings/${wedding.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Could not save your changes.");
    }
    return data;
  }

  async function handlePhotoFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (photosInputRef.current) photosInputRef.current.value = "";
    if (files.length === 0) return;

    const room = MAX_WEDDING_PHOTOS - photos.length;
    if (room <= 0) {
      setInvitationError(
        `Your invitation holds up to ${MAX_WEDDING_PHOTOS} photographs. Remove one to add another.`
      );
      return;
    }

    const accepted = files.slice(0, room);
    setInvitationError(
      files.length > room
        ? `Added ${room} photo${room === 1 ? "" : "s"} — the invitation keeps up to ${MAX_WEDDING_PHOTOS}.`
        : null
    );

    setReadingPhotos(true);
    const added: string[] = [];
    for (const file of accepted) {
      if (!file.type.startsWith("image/")) {
        setInvitationError("Please choose JPG or PNG photographs.");
        continue;
      }
      if (file.size > 8 * 1024 * 1024) {
        setInvitationError("Each photograph must be smaller than 8 MB.");
        continue;
      }
      try {
        added.push(await compressFileToDataUrl(file, 1400));
      } catch {
        setInvitationError("Could not read one of these photographs. Please try another.");
      }
    }
    if (added.length > 0) {
      setPhotos((prev) => [...prev, ...added].slice(0, MAX_WEDDING_PHOTOS));
      setInvitationDirty(true);
    }
    setReadingPhotos(false);
  }

  function removePhoto(index: number) {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setInvitationDirty(true);
  }

  function makeCover(index: number) {
    setPhotos((prev) => {
      const next = [...prev];
      const [picked] = next.splice(index, 1);
      return [picked, ...next];
    });
    setInvitationDirty(true);
  }

  async function handleSaveInvitation(event: React.FormEvent) {
    event.preventDefault();
    setInvitationError(null);

    if (!partner1Name.trim() || !partner2Name.trim()) {
      setInvitationError("Both names are needed for the invitation.");
      return;
    }
    if (!weddingDate) {
      setInvitationError("Please choose your wedding date.");
      return;
    }

    setInvitationState("saving");
    try {
      await patchWedding({
        partner1Name: partner1Name.trim(),
        partner2Name: partner2Name.trim(),
        weddingDate,
        coverImage: photos[0] ?? null,
        photos,
      });
      setInvitationState("saved");
      setInvitationDirty(false);
      router.refresh();
      setTimeout(() => setInvitationState("idle"), 2500);
    } catch (err) {
      setInvitationState("idle");
      setInvitationError((err as Error).message);
    }
  }

  function updateEvent(id: string, patch: Partial<StudioEvent>) {
    setEvents((prev) => prev.map((event) => (event.id === id ? { ...event, ...patch } : event)));
    setDirtyEventIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setTimelineError(null);
  }

  async function handleSaveTimeline() {
    if (dirtyEventIds.length === 0) return;

    const invalid = events.find(
      (event) => dirtyEventIds.includes(event.id) && (!event.time.trim() || !event.title.trim())
    );
    if (invalid) {
      setTimelineError("Every ceremony needs a time and a name.");
      return;
    }

    setTimelineState("saving");
    setTimelineError(null);
    try {
      for (const id of dirtyEventIds) {
        const event = events.find((item) => item.id === id);
        if (!event) continue;
        const res = await fetch(`/api/weddings/${wedding.id}/events`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventId: id,
            time: event.time,
            title: event.title,
            location: event.location ?? "",
            description: event.description ?? "",
            icon: event.icon,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || "Could not save the timeline.");
        }
      }
      setDirtyEventIds([]);
      setTimelineState("saved");
      router.refresh();
      setTimeout(() => setTimelineState("idle"), 2500);
    } catch (err) {
      setTimelineState("idle");
      setTimelineError((err as Error).message);
    }
  }

  async function handleAddEvent(event: React.FormEvent) {
    event.preventDefault();
    if (!newEvent.time.trim() || !newEvent.title.trim()) return;

    setAddingEvent(true);
    setTimelineError(null);
    try {
      const res = await fetch(`/api/weddings/${wedding.id}/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          time: newEvent.time.trim(),
          title: newEvent.title.trim(),
          location: newEvent.location.trim(),
          icon: newEvent.icon,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.event) {
        throw new Error(data.error || "Could not add this ceremony.");
      }
      setEvents((prev) =>
        sortEvents([
          ...prev,
          {
            id: data.event.id,
            time: data.event.time,
            title: data.event.title,
            location: data.event.location,
            description: data.event.description,
            icon: data.event.icon,
            sortOrder: data.event.sortOrder,
          },
        ])
      );
      setNewEvent({ time: "", title: "", location: "", icon: "ceremony" });
      setShowAddEvent(false);
    } catch (err) {
      setTimelineError((err as Error).message);
    } finally {
      setAddingEvent(false);
    }
  }

  async function handleDeleteEvent(id: string) {
    if (!window.confirm("Remove this ceremony from your day-of timeline?")) return;

    setDeletingEventId(id);
    setTimelineError(null);
    try {
      const res = await fetch(
        `/api/weddings/${wedding.id}/events?eventId=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not remove this ceremony.");
      }
      setEvents((prev) => prev.filter((event) => event.id !== id));
      setDirtyEventIds((prev) => prev.filter((eventId) => eventId !== id));
    } catch (err) {
      setTimelineError((err as Error).message);
    } finally {
      setDeletingEventId(null);
    }
  }

  async function handleSaveDrive(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = driveUrl.trim();
    if (trimmed && !/^https?:\/\//i.test(trimmed)) {
      setDriveError("Paste the full Drive folder link, starting with https://");
      return;
    }

    setDriveState("saving");
    setDriveError(null);
    try {
      await patchWedding({ driveUrl: trimmed || null });
      setDriveState("saved");
      router.refresh();
      setTimeout(() => setDriveState("idle"), 2500);
    } catch (err) {
      setDriveState("idle");
      setDriveError((err as Error).message);
    }
  }

  async function handleTogglePlaylist(next: boolean) {
    setShowPlaylist(next);
    setPlaylistSaving(true);
    setPlaylistError(null);
    try {
      await patchWedding({ showPlaylist: next });
      router.refresh();
    } catch (err) {
      setShowPlaylist(!next);
      setPlaylistError((err as Error).message);
    } finally {
      setPlaylistSaving(false);
    }
  }

  return (
    <div className="invite-stage invite-scope min-h-screen overflow-x-hidden pb-20">
      <div className="photo-stage" aria-hidden>
        <div className="photo-stage-image" />
        <div className="photo-stage-scrim" />
      </div>
      <div className="invite-stage-backdrop" aria-hidden />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="font-script text-2xl leading-none text-[#FAF7F0] sm:text-3xl">
              AreOne
            </span>
            <span className="border-l border-[#FAF7F0]/25 pl-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#EEE7DA]/80">
              Planner Studio
            </span>
          </Link>

          <nav className="flex items-center gap-2">
            <Link
              href="/couple/dashboard"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#FAF7F0]/20 bg-black/20 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#EEE7DA] backdrop-blur-md transition hover:border-[#FAF7F0]/45 hover:text-[#FAF7F0]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Dashboard
            </Link>
            <a
              href={`/w/${wedding.slug}?preview=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ivory-ghost min-h-[40px] px-4 text-[10px] font-semibold uppercase tracking-[0.14em]"
            >
              <Eye className="h-3.5 w-3.5" />
              Guest view
            </a>
          </nav>
        </header>

        <div className="mt-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#FAF7F0]/15 pb-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#B7A991]">
              Everything, beautifully in one place
            </p>
            <h1 className="mt-3 text-3xl leading-tight text-[#FAF7F0] sm:text-5xl">
              Design the day,{" "}
              <span className="italic text-[#B7A991]">watch it come alive.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#EEE7DA]/85">
              Edit on the left and every change appears instantly in the guest preview on
              the right. Save a section when it feels exactly right.
            </p>
          </div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#FAF7F0]/15 bg-[#1E1B18]/40 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#EEE7DA]/70 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B7A991]" />
            {wedding.slug}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start lg:gap-10">
          {/* ------------------------------ EDITOR ------------------------------ */}
          <div>
            {/* 01 — The invitation */}
            <form
              onSubmit={handleSaveInvitation}
              className="border-b border-[#FAF7F0]/15 pb-9"
            >
              <div className="flex items-baseline gap-4">
                <span className="font-editorial text-2xl italic leading-none text-[#B7A991]">
                  01
                </span>
                <div>
                  <h2 className="text-xl text-[#FAF7F0]">The invitation</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#EEE7DA]/65">
                    The photographs, names and date your guests meet first.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className={labelClass}>Photographs</span>
                    <span className="text-[10px] tabular-nums text-[#EEE7DA]/45">
                      {photos.length}/{MAX_WEDDING_PHOTOS}
                    </span>
                  </div>
                  <div className="relative overflow-hidden rounded-2xl border border-[#FAF7F0]/15 bg-[#1E1B18]">
                    {coverImage ? (
                      <img
                        src={coverImage}
                        alt="Invitation cover"
                        className="aspect-[16/9] w-full object-cover"
                      />
                    ) : (
                      <div className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 text-[#EEE7DA]/45">
                        <ImagePlus className="h-7 w-7" strokeWidth={1.4} />
                        <span className="text-xs">Add the photographs guests will see first</span>
                      </div>
                    )}

                    {coverImage && (
                      <span className="absolute left-3 top-3 rounded-full bg-black/55 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#FAF7F0] backdrop-blur-md">
                        Cover
                      </span>
                    )}

                    <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => photosInputRef.current?.click()}
                        disabled={readingPhotos}
                        className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#FAF7F0]/25 bg-black/45 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FAF7F0] backdrop-blur-md transition hover:border-[#FAF7F0]/50 disabled:opacity-60"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        {readingPhotos
                          ? "Reading photos..."
                          : coverImage
                            ? "Add photos"
                            : "Upload photos"}
                      </button>
                      {coverImage && (
                        <button
                          type="button"
                          onClick={() => removePhoto(0)}
                          title="Remove cover photo"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#FAF7F0]/25 bg-black/45 text-[#FAF7F0] backdrop-blur-md transition hover:border-[#E3A08F]/70 hover:text-[#E3A08F]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {photos.length > 1 && (
                    <div className="mt-2.5 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                      {photos.slice(1).map((photo, index) => (
                        <div
                          key={`${index}-${photo.slice(0, 24)}`}
                          className="relative overflow-hidden rounded-xl border border-[#FAF7F0]/12 bg-[#1E1B18]"
                        >
                          <img src={photo} alt="" className="aspect-square w-full object-cover" />
                          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/75 to-transparent px-1.5 pb-1.5 pt-4">
                            <button
                              type="button"
                              onClick={() => makeCover(index + 1)}
                              className="rounded-full bg-black/45 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.08em] text-[#FAF7F0] backdrop-blur-md transition hover:bg-black/65"
                            >
                              Make cover
                            </button>
                            <button
                              type="button"
                              onClick={() => removePhoto(index + 1)}
                              aria-label="Remove photo"
                              className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/45 text-[#FAF7F0] backdrop-blur-md transition hover:text-[#E3A08F]"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {photos.length < MAX_WEDDING_PHOTOS && (
                        <button
                          type="button"
                          onClick={() => photosInputRef.current?.click()}
                          disabled={readingPhotos}
                          className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#FAF7F0]/25 text-[#EEE7DA]/50 transition hover:border-[#B7A991]/60 hover:text-[#FAF7F0] disabled:opacity-50"
                        >
                          <Plus className="h-4 w-4" />
                          <span className="text-[9px] font-semibold uppercase tracking-[0.1em]">
                            Add
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  {photos.length === 1 && (
                    <button
                      type="button"
                      onClick={() => photosInputRef.current?.click()}
                      disabled={readingPhotos}
                      className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#FAF7F0]/25 px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#EEE7DA]/55 transition hover:border-[#B7A991]/60 hover:text-[#FAF7F0] disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add another photograph
                    </button>
                  )}

                  <p className="mt-2 text-[11px] leading-relaxed text-[#EEE7DA]/45">
                    Up to {MAX_WEDDING_PHOTOS} photographs appear across your invitation. The
                    first one is the cover — choose “Make cover” on any photo to feature it.
                  </p>

                  <input
                    ref={photosInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoFiles}
                    className="hidden"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className={labelClass}>Partner one</span>
                    <input
                      type="text"
                      value={partner1Name}
                      onChange={(event) => {
                        setPartner1Name(event.target.value);
                        setInvitationDirty(true);
                      }}
                      placeholder="Priya"
                      maxLength={60}
                      className={inputClass}
                    />
                  </label>
                  <label className="block">
                    <span className={labelClass}>Partner two</span>
                    <input
                      type="text"
                      value={partner2Name}
                      onChange={(event) => {
                        setPartner2Name(event.target.value);
                        setInvitationDirty(true);
                      }}
                      placeholder="Rohan"
                      maxLength={60}
                      className={inputClass}
                    />
                  </label>
                </div>

                <label className="block sm:max-w-[16rem]">
                  <span className={labelClass}>Wedding date</span>
                  <input
                    type="date"
                    value={weddingDate}
                    onChange={(event) => {
                      setWeddingDate(event.target.value);
                      setInvitationDirty(true);
                    }}
                    className={inputClass}
                  />
                </label>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={invitationState === "saving" || readingPhotos}
                    className="btn-olive inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-[10px] font-semibold uppercase tracking-[0.16em] disabled:opacity-60"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {invitationState === "saving" ? "Saving..." : "Save the invitation"}
                  </button>
                  {invitationState === "saved" && (
                    <span className={savedClass}>
                      <Check className="h-3.5 w-3.5" /> Live on your page
                    </span>
                  )}
                  {invitationError && <span className={errorClass}>{invitationError}</span>}
                </div>
              </div>
            </form>

            {/* 02 — Ceremonies & timeline */}
            <section className="border-b border-[#FAF7F0]/15 py-9">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-baseline gap-4">
                  <span className="font-editorial text-2xl italic leading-none text-[#B7A991]">
                    02
                  </span>
                  <div>
                    <h2 className="text-xl text-[#FAF7F0]">Ceremonies & timeline</h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#EEE7DA]/65">
                      Every moment of the day, in the order guests will live it.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddEvent((current) => !current)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#FAF7F0]/25 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#EEE7DA] transition hover:border-[#B7A991]/70 hover:text-[#FAF7F0]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add ceremony
                </button>
              </div>

              {showAddEvent && (
                <form
                  onSubmit={handleAddEvent}
                  className="mt-5 rounded-2xl border border-[#B7A991]/35 bg-[#1E1B18]/55 p-4"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
                    <label className="block">
                      <span className={labelClass}>Time</span>
                      <input
                        type="text"
                        placeholder="16:30"
                        value={newEvent.time}
                        onChange={(event) =>
                          setNewEvent((prev) => ({ ...prev, time: event.target.value }))
                        }
                        className={inputClass}
                        required
                      />
                    </label>
                    <label className="block">
                      <span className={labelClass}>Ceremony</span>
                      <input
                        type="text"
                        placeholder="Varmala & Wedding Ceremony"
                        value={newEvent.title}
                        onChange={(event) =>
                          setNewEvent((prev) => ({ ...prev, title: event.target.value }))
                        }
                        className={inputClass}
                        required
                      />
                    </label>
                    <label className="block">
                      <span className={labelClass}>Where</span>
                      <input
                        type="text"
                        placeholder="The Sacred Mandap"
                        value={newEvent.location}
                        onChange={(event) =>
                          setNewEvent((prev) => ({ ...prev, location: event.target.value }))
                        }
                        className={inputClass}
                      />
                    </label>
                    <label className="block">
                      <span className={labelClass}>Icon</span>
                      <select
                        value={newEvent.icon}
                        onChange={(event) =>
                          setNewEvent((prev) => ({ ...prev, icon: event.target.value }))
                        }
                        className={inputClass}
                      >
                        {EVENT_ICON_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="mt-3 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddEvent(false)}
                      className="min-h-[38px] rounded-full px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#EEE7DA]/70 transition hover:text-[#FAF7F0]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={addingEvent}
                      className="btn-olive inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-5 text-[10px] font-semibold uppercase tracking-[0.14em] disabled:opacity-60"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {addingEvent ? "Adding..." : "Add to the day"}
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-5 space-y-2.5">
                {events.length === 0 && (
                  <p className="rounded-2xl border border-dashed border-[#FAF7F0]/20 px-4 py-6 text-center text-xs text-[#EEE7DA]/55">
                    No ceremonies yet. Add the first moment of your day.
                  </p>
                )}

                {events.map((event) => (
                  <div
                    key={event.id}
                    className="rounded-2xl border border-[#FAF7F0]/12 bg-[#1E1B18]/40 p-3"
                  >
                    <div className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-2">
                      <input
                        type="text"
                        value={event.time}
                        aria-label="Ceremony time"
                        onChange={(e) => updateEvent(event.id, { time: e.target.value })}
                        className={`${inputClass} px-2.5 py-2 text-center text-xs tabular-nums`}
                      />
                      <input
                        type="text"
                        value={event.title}
                        aria-label="Ceremony name"
                        onChange={(e) => updateEvent(event.id, { title: e.target.value })}
                        className={`${inputClass} py-2 text-sm`}
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(event.id)}
                        disabled={deletingEventId === event.id}
                        title="Remove ceremony"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#EEE7DA]/45 transition hover:text-[#E3A08F] disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 grid grid-cols-[minmax(0,1fr)_8.5rem] gap-2">
                      <input
                        type="text"
                        value={event.location ?? ""}
                        aria-label="Ceremony location"
                        placeholder="Where does it happen?"
                        onChange={(e) => updateEvent(event.id, { location: e.target.value })}
                        className={`${inputClass} py-2 text-xs`}
                      />
                      <select
                        value={event.icon}
                        aria-label="Ceremony icon"
                        onChange={(e) => updateEvent(event.id, { icon: e.target.value })}
                        className={`${inputClass} py-2 text-xs`}
                      >
                        {EVENT_ICON_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSaveTimeline}
                  disabled={timelineState === "saving" || dirtyEventIds.length === 0}
                  className="btn-olive inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-[10px] font-semibold uppercase tracking-[0.16em] disabled:opacity-45"
                >
                  <Check className="h-3.5 w-3.5" />
                  {timelineState === "saving"
                    ? "Saving..."
                    : dirtyEventIds.length > 0
                      ? `Save ${dirtyEventIds.length} change${dirtyEventIds.length === 1 ? "" : "s"}`
                      : "Timeline saved"}
                </button>
                {timelineState === "saved" && (
                  <span className={savedClass}>
                    <Check className="h-3.5 w-3.5" /> Live on your page
                  </span>
                )}
                {timelineState !== "saved" && dirtyEventIds.length === 0 && (
                  <span className="text-xs text-[#EEE7DA]/45">
                    Edits preview instantly — save to publish them.
                  </span>
                )}
                {timelineError && <span className={errorClass}>{timelineError}</span>}
              </div>
            </section>

            {/* 03 — Share The Love / Drive */}
            <form onSubmit={handleSaveDrive} className="border-b border-[#FAF7F0]/15 py-9">
              <div className="flex items-baseline gap-4">
                <span className="font-editorial text-2xl italic leading-none text-[#B7A991]">
                  03
                </span>
                <div>
                  <h2 className="text-xl text-[#FAF7F0]">Share The Love</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#EEE7DA]/65">
                    Connect a Google Drive folder and let guests drop their photographs and
                    videos straight into it.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <label className="block">
                  <span className={labelClass}>Google Drive folder link</span>
                  <div className="relative">
                    <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B7A991]" />
                    <input
                      type="url"
                      value={driveUrl}
                      onChange={(event) => setDriveUrl(event.target.value)}
                      placeholder="https://drive.google.com/drive/folders/..."
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </label>

                <p className="text-[11px] leading-relaxed text-[#EEE7DA]/55">
                  Set the folder to “Anyone with the link can edit” so uploads arrive without
                  a login. Guests will see an “Upload your photos” button inside Share The
                  Love.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={driveState === "saving"}
                    className="btn-olive inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-[10px] font-semibold uppercase tracking-[0.16em] disabled:opacity-60"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {driveState === "saving" ? "Saving..." : "Save Drive link"}
                  </button>
                  {driveState === "saved" && (
                    <span className={savedClass}>
                      <Check className="h-3.5 w-3.5" /> Live on your page
                    </span>
                  )}
                  {driveUrl && driveState !== "saved" && (
                    <a
                      href={driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[#EEE7DA]/60 underline decoration-[#B7A991]/50 underline-offset-4 transition hover:text-[#FAF7F0]"
                    >
                      Open folder
                    </a>
                  )}
                  {driveError && <span className={errorClass}>{driveError}</span>}
                </div>
              </div>
            </form>

            {/* 04 — Playlist */}
            <section className="py-9">
              <div className="flex items-baseline gap-4">
                <span className="font-editorial text-2xl italic leading-none text-[#B7A991]">
                  04
                </span>
                <div>
                  <h2 className="text-xl text-[#FAF7F0]">Wedding playlist</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#EEE7DA]/65">
                    Guest song requests, gathered into one dance floor.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-start justify-between gap-5 rounded-2xl border border-[#FAF7F0]/12 bg-[#1E1B18]/40 p-4">
                <div>
                  <p className="text-sm text-[#FAF7F0]">Show the playlist on your page</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#EEE7DA]/60">
                    Remove it entirely when you would rather keep the music a surprise.
                  </p>
                  {!showPlaylist && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#B7A991]">
                      <X className="h-3 w-3" /> Hidden from your wedding page
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={showPlaylist}
                  aria-label="Show wedding playlist to guests"
                  disabled={playlistSaving}
                  onClick={() => handleTogglePlaylist(!showPlaylist)}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition ${
                    showPlaylist
                      ? "border-[#85866B] bg-[#85866B]"
                      : "border-[#FAF7F0]/25 bg-[#FAF7F0]/10"
                  } disabled:opacity-60`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-[#FAF7F0] shadow transition ${
                      showPlaylist ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {initialSongs.length > 0 ? (
                <div className="mt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#EEE7DA]/50">
                    {initialSongs.length} guest request{initialSongs.length === 1 ? "" : "s"}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {initialSongs.slice(0, 5).map((song) => (
                      <span
                        key={song.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.04] px-3 py-1 text-[11px] text-[#EEE7DA]/85"
                      >
                        <Disc3 className="h-3 w-3 text-[#B7A991]" />
                        {song.title}
                        <span className="text-[#EEE7DA]/40">· {song.artist}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-[11px] text-[#EEE7DA]/50">
                  No songs yet — guests can add requests from your page.
                </p>
              )}

              {playlistError && <p className={`mt-3 ${errorClass}`}>{playlistError}</p>}
            </section>
          </div>

          {/* ------------------------------ PREVIEW ------------------------------ */}
          <div className="lg:sticky lg:top-6">
            <div className="overflow-hidden rounded-[2rem] border border-[#FAF7F0]/15 bg-[#151210]/75 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.85)] backdrop-blur-xl lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto [scrollbar-width:thin]">
              <div className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-[#FAF7F0]/10 bg-[#141210]/85 px-4 py-2.5 backdrop-blur-md">
                <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B7A991]">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#B7A991] opacity-60 motion-reduce:animate-none" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#B7A991]" />
                  </span>
                  Live preview
                </span>
                {hasUnsavedEdits ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B98A]/40 bg-[#D9B98A]/10 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#E4C9A3]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D9B98A]" />
                    Unsaved edits
                  </span>
                ) : (
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[#EEE7DA]/50">
                    Live to guests
                  </span>
                )}
              </div>

              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#24201C]">
                {coverImage ? (
                  <img
                    src={coverImage}
                    alt={`${partner1Name} and ${partner2Name}`}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <ImagePlus className="h-8 w-8 text-[#EEE7DA]/25" strokeWidth={1.3} />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0D0B] via-[#0F0D0B]/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 px-6 pb-6 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#FAF7F0]/75">
                    We&apos;re getting married
                  </p>
                  <p className="font-script mt-1 text-4xl leading-tight text-[#FAF7F0] sm:text-5xl">
                    {partner1Name || "Partner one"} &amp; {partner2Name || "Partner two"}
                  </p>
                  <p className="font-editorial mt-1 text-sm tracking-[0.16em] text-[#EEE7DA]">
                    {formatWeddingDate(weddingDate, "en")}
                  </p>
                </div>
              </div>

              {photos.length > 1 && (
                <div
                  className="grid gap-0.5"
                  style={{
                    gridTemplateColumns: `repeat(${Math.min(photos.length - 1, 3)}, minmax(0, 1fr))`,
                  }}
                >
                  {photos.slice(1, 4).map((photo, index) => (
                    <div key={`${index}-${photo.slice(0, 24)}`} className="aspect-square overflow-hidden bg-[#24201C]">
                      <img src={photo} alt="" className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              )}

              <div className="px-5 py-6 sm:px-6">
                <div className="text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B7A991]">
                    The wedding day
                  </p>
                  <div className="mx-auto mt-3 h-px w-12 bg-[#FAF7F0]/20" />
                </div>

                <div className="relative mx-auto mt-5 max-w-sm space-y-5 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-[#FAF7F0]/12">
                  {events.length === 0 && (
                    <p className="text-center text-[11px] text-[#EEE7DA]/45">
                      Your day-of timeline will appear here.
                    </p>
                  )}
                  {events.map((event) => (
                    <div key={event.id} className="relative flex items-start gap-4">
                      <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#B7A991]/40 bg-[#1E1B18] text-[#B7A991]">
                        <EventGlyph icon={event.icon} className="h-4 w-4" />
                      </span>
                      <div className="pt-0.5">
                        <p className="font-editorial text-sm tabular-nums text-[#B7A991]">
                          {event.time || "—"}
                        </p>
                        <p className="text-sm text-[#FAF7F0]">
                          {event.title || "Untitled ceremony"}
                        </p>
                        {event.location && (
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#EEE7DA]/60">
                            <MapPin className="h-3 w-3" />
                            {event.location}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="my-7 flex items-center justify-center gap-3 text-[#B7A991]/60">
                  <span className="h-px w-10 bg-current" />
                  <Sparkles className="h-4 w-4" strokeWidth={1.5} />
                  <span className="h-px w-10 bg-current" />
                </div>

                <div className="rounded-[26px] border border-[#DDE5EB]/20 bg-[#DDE5EB]/10 px-5 py-6 text-center">
                  <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-[#DDE5EB]/25 bg-white/5 text-[#DDE5EB]">
                    <Camera className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <p className="font-editorial mt-2 text-lg uppercase tracking-[0.18em] text-[#DDE5EB]">
                    Share The Love
                  </p>
                  <p className="mx-auto mt-1 max-w-xs text-[11px] leading-relaxed text-[#DDE5EB]/70">
                    Help us capture our special day by sharing your photos and stories.
                  </p>
                  {driveUrl && /^https?:\/\//i.test(driveUrl) ? (
                    <a
                      href={driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-olive mt-4 inline-flex min-h-[38px] items-center gap-2 rounded-full px-5 text-[10px] font-semibold uppercase tracking-[0.14em]"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Upload your photos
                    </a>
                  ) : (
                    <p className="mt-4 text-[10px] italic text-[#DDE5EB]/50">
                      Add a Drive folder above to let guests upload photographs.
                    </p>
                  )}
                  <div className="mt-3 flex justify-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE5EB]/25 bg-white/5 px-4 py-1.5 text-[11px] font-semibold text-[#DDE5EB]">
                      <Hash className="h-3 w-3" />
                      {hashtag}
                    </span>
                  </div>
                </div>

                {showPlaylist && (
                  <div className="mt-6 text-center">
                    <div className="flex items-center justify-center gap-2 text-[#B7A991]">
                      <Music className="h-4 w-4" strokeWidth={1.6} />
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                        Our wedding playlist
                      </p>
                    </div>
                    {initialSongs.length > 0 ? (
                      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                        {initialSongs.slice(0, 4).map((song) => (
                          <span
                            key={song.id}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.04] px-3 py-1 text-[11px] text-[#EEE7DA]/85"
                          >
                            <Disc3 className="h-3 w-3 text-[#B7A991]" />
                            {song.title}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-[11px] text-[#EEE7DA]/45">
                        Guests can add their favourite songs here.
                      </p>
                    )}
                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#FAF7F0]/25 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#EEE7DA]/80">
                      <Plus className="h-3 w-3" />
                      Add a song
                    </span>
                  </div>
                )}

                <div className="mt-8 border-t border-[#FAF7F0]/12 pt-6 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B7A991]">
                    Wedding registry
                  </p>
                  <h3 className="mt-2 text-2xl text-[#FAF7F0]">
                    Here&apos;s what we&apos;re dreaming of
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-[11px] leading-relaxed text-[#EEE7DA]/65">
                    {wedding.story ||
                      "Your blessings and presence are the greatest gift. Here is what will truly help us build our life together."}
                  </p>

                  {goals.length > 0 ? (
                    <div className="mt-4 grid grid-cols-2 gap-2.5 text-left">
                      {goals.slice(0, 4).map((goal) => (
                        <div
                          key={goal.id}
                          className="overflow-hidden rounded-2xl border border-[#FAF7F0]/12 bg-[#1E1B18]/50"
                        >
                          {goal.image && (
                            <img
                              src={goal.image}
                              alt=""
                              className="aspect-[16/9] w-full object-cover"
                            />
                          )}
                          <div className="p-3">
                            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#B7A991]/80">
                              {goalTypeLabel(goal.type)}
                            </p>
                            <p className="mt-1 text-xs leading-snug text-[#FAF7F0]">
                              {goal.title}
                            </p>
                            {goal.type === "contribution" && goal.targetAmount ? (
                              <p className="mt-1 text-[10px] tabular-nums text-[#EEE7DA]/50">
                                {formatINR(goal.targetAmount)} goal
                              </p>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 text-[11px] text-[#EEE7DA]/45">
                      Add goals from your dashboard to see them in this preview.
                    </p>
                  )}

                  {goals.length > 4 && (
                    <p className="mt-2 text-[10px] text-[#EEE7DA]/45">
                      + {goals.length - 4} more dream{goals.length - 4 === 1 ? "" : "s"}
                    </p>
                  )}
                </div>

                <div className="mt-7 border-t border-[#FAF7F0]/10 pt-5 text-center">
                  <p className="font-script text-2xl text-[#FAF7F0]">AreOne</p>
                </div>
              </div>
            </div>

            <p className="mt-3 text-center text-[10px] tracking-[0.08em] text-[#EEE7DA]/40">
              Preview reflects unsaved edits. Save each section to publish it.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
