"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, Clock, MapPin, Shirt } from "lucide-react";
import { formatTime12h } from "@/lib/format";
import {
  INVITE_COPY,
  LOCALE_STORAGE_KEY,
  resolveLocale,
  type SupportedLang,
} from "@/lib/i18n";
import { DIET_OPTIONS, sideLabel, timezoneAbbreviation } from "@/lib/cultural";

/**
 * Guest RSVP page — personal invite link, no OTP, no login.
 * Locale: guest's saved choice, else the wedding's language, else
 * English. Elder-friendly: big buttons, plain words, both locales.
 */

interface InviteEvent {
  id: string;
  title: string;
  time: string;
  eventDate: string | null;
  location: string | null;
  venueAddress: string | null;
  mapUrl: string | null;
  dressCode: string | null;
  description: string | null;
}

interface InviteData {
  guest: {
    name: string;
    side: string;
    partySize: number;
    diet: string | null;
    whatsappOptIn: boolean;
  };
  wedding: {
    partner1Name: string;
    partner2Name: string;
    weddingDate: string;
    slug: string;
    language?: string;
    timezone?: string;
  } | null;
  events: InviteEvent[];
  rsvps: { eventId: string; status: string; partyCount: number; mealPreference: string | null }[];
}

type Answer = { status: "yes" | "no" | "maybe" | ""; partyCount: number; meal: string };

function formatDate(iso: string | null, lang: SupportedLang) {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const [data, setData] = useState<InviteData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [diet, setDiet] = useState("");
  const [whatsapp, setWhatsapp] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lang, setLangState] = useState<SupportedLang>("en");
  const [dietNote, setDietNote] = useState("");
  const t = INVITE_COPY[lang];

  const setLang = (next: SupportedLang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    fetch(`/api/guest/${encodeURIComponent(token)}/rsvp`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("not-found");
        return (await res.json()) as InviteData;
      })
      .then((payload) => {
        setData(payload);
        try {
          setLangState(
            resolveLocale(
              window.localStorage.getItem(LOCALE_STORAGE_KEY),
              payload.wedding?.language
            )
          );
        } catch {
          setLangState(resolveLocale(payload.wedding?.language));
        }
        const rawDiet = payload.guest.diet ?? "";
        if (rawDiet.startsWith("allergy:")) {
          setDiet("allergy");
          setDietNote(rawDiet.slice("allergy:".length).trim());
        } else {
          setDiet(rawDiet);
        }
        setWhatsapp(payload.guest.whatsappOptIn);
        const initial: Record<string, Answer> = {};
        for (const ev of payload.events) {
          const existing = payload.rsvps.find((r) => r.eventId === ev.id);
          initial[ev.id] = {
            status: (existing?.status as Answer["status"]) ?? "",
            partyCount: existing?.partyCount || payload.guest.partySize || 1,
            meal: existing?.mealPreference ?? "",
          };
        }
        setAnswers(initial);
        if (payload.rsvps.length > 0) setSaved(true);
      })
      .catch(() => setLoadError("load-error"));
  }, [token]);

  function setAnswer(eventId: string, patch: Partial<Answer>) {
    setSaved(false);
    setAnswers((prev) => ({
      ...prev,
      [eventId]: { ...(prev[eventId] ?? { status: "", partyCount: 1, meal: "" }), ...patch },
    }));
  }

  async function handleSubmit() {
    if (!data) return;
    const responses = data.events
      .filter((ev) => answers[ev.id]?.status)
      .map((ev) => ({
        eventId: ev.id,
        status: answers[ev.id].status,
        partyCount: answers[ev.id].partyCount,
        mealPreference: answers[ev.id].meal || undefined,
      }));
    if (responses.length === 0) {
      setError(t.pickOneError);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/guest/${encodeURIComponent(token)}/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          responses,
          whatsappOptIn: whatsapp,
          diet:
            diet === "allergy" && dietNote.trim()
              ? `allergy: ${dietNote.trim()}`
              : diet,
        }),
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        setError(payload.error || t.saveError);
        return;
      }
      setSaved(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError(t.networkError);
    } finally {
      setSaving(false);
    }
  }

  if (loadError) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl items-center px-5 py-10">
        <div className="w-full rounded-3xl border border-[#E3D9C8] bg-white p-8 text-center shadow-sm">
          <p className="text-lg leading-relaxed text-[#1A1714]">{t.loadError}</p>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-5">
        <p className="text-lg text-[#5A5348]">{t.loading}</p>
      </main>
    );
  }

  const couple = data.wedding
    ? `${data.wedding.partner1Name} ❤️ ${data.wedding.partner2Name}`
    : t.weddingInvitation;

  return (
    <main lang={lang} className="mx-auto min-h-screen max-w-xl px-4 py-8 sm:px-5">
      <div className="mb-6 flex items-center justify-between rounded-full border border-[#1A1714] bg-[#1A1714] py-2 pl-5 pr-2 shadow-md">
        <span className="flex items-baseline gap-2.5">
          <span className="font-script text-3xl leading-none text-[#FAF7F2]">AreOne</span>
          <span className="hidden text-xs font-semibold uppercase tracking-[0.18em] text-[#EFE8DC]/80 sm:inline">
            {t.brandTagline}
          </span>
        </span>
        {data.wedding?.slug && (
          <Link
            href={`/w/${data.wedding.slug}`}
            className="inline-flex min-h-[40px] items-center rounded-full bg-[#FAF7F2] px-4 text-sm font-bold text-[#5C0A1E] transition hover:bg-[#F6E7C1]"
          >
            {t.viewWeddingPage}
          </Link>
        )}
      </div>
      <header className="text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#8A6D1F]">
          {t.eyebrow}
        </p>
        <h1 className="mt-3 text-3xl font-bold leading-snug text-[#1A1714] sm:text-4xl">
          {couple}
        </h1>
        {data.wedding && (
          <p className="mt-2 text-lg text-[#5A5348]">
            {formatDate(data.wedding.weddingDate.slice(0, 10), lang)}
          </p>
        )}
        <p className="mt-5 text-lg leading-relaxed text-[#1A1714]">
          {t.greeting(data.guest.name)}
        </p>
        {data.wedding && data.guest.side !== "both" && (
          <p className="mt-2 inline-block rounded-full border border-[#C9BBA3]/60 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6D1F]">
            {t.sideLabelPrefix}:{" "}
            {sideLabel(
              data.guest.side,
              data.wedding.partner1Name,
              data.wedding.partner2Name,
              lang
            )}
          </p>
        )}
        <p className="mt-2 text-base leading-relaxed text-[#5A5348]">{t.intro}</p>
        <div
          className="mt-4 inline-flex rounded-full border border-[#E3D9C8] bg-white p-0.5"
          role="group"
          aria-label="Language switch"
        >
          {(["en", "hi"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={`min-h-[36px] rounded-full px-4 text-xs font-semibold transition ${
                lang === l ? "bg-[#1A1714] text-[#FAF7F2]" : "text-[#5A5348]"
              }`}
            >
              {l === "en" ? "EN" : "हिंदी"}
            </button>
          ))}
        </div>
      </header>

      {saved && (
        <div className="mt-6 flex items-start gap-3 rounded-3xl border border-[#2F6B3A]/40 bg-[#F1F5EA] p-5">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#2F6B3A]" />
          <div>
            <p className="text-lg font-bold text-[#3E4A33]">{t.savedTitle}</p>
            <p className="mt-1 text-base text-[#2F6B3A]">{t.savedBody}</p>
          </div>
        </div>
      )}

      <section className="mt-7 space-y-5">
        {data.events.length === 0 && (
          <p className="rounded-3xl border border-[#E3D9C8] bg-white p-6 text-center text-lg text-[#5A5348]">
            {t.noEvents}
          </p>
        )}
        {data.events.map((ev) => {
          const ans = answers[ev.id] ?? { status: "" as const, partyCount: 1, meal: "" };
          return (
            <article
              key={ev.id}
              className="rounded-3xl border border-[#E3D9C8] bg-white p-5 shadow-sm sm:p-6"
            >
              <h2 className="text-2xl font-bold text-[#1A1714]">{ev.title}</h2>
              <div className="mt-3 space-y-1.5 text-base text-[#5A5348]">
                {ev.eventDate && (
                  <p className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 shrink-0 text-[#1A1714]" />
                    {formatDate(ev.eventDate, lang)}
                  </p>
                )}
                {ev.time && (
                  <p className="flex items-center gap-2">
                    <Clock className="h-5 w-5 shrink-0 text-[#1A1714]" />
                    {t.timeLabel}: {formatTime12h(ev.time)}{" "}
                    {data.wedding?.timezone
                      ? `(${timezoneAbbreviation(data.wedding.timezone, new Date(), lang)})`
                      : ""}
                  </p>
                )}
                {(ev.location || ev.venueAddress) && (
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#1A1714]" />
                    <span>
                      {[ev.location, ev.venueAddress].filter(Boolean).join(", ")}
                      {ev.mapUrl && (
                        <>
                          {" "}
                          <a
                            href={ev.mapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#2F6B3A] underline"
                          >
                            {t.viewMap}
                          </a>
                        </>
                      )}
                    </span>
                  </p>
                )}
                {ev.dressCode && (
                  <p className="flex items-center gap-2">
                    <Shirt className="h-5 w-5 shrink-0 text-[#1A1714]" />
                    {t.dressLabel}: {ev.dressCode}
                  </p>
                )}
                {ev.description && <p>{ev.description}</p>}
              </div>

              <p className="mt-5 text-lg font-semibold text-[#1A1714]">
                {t.willYouCome}
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {(
                  [
                    ["yes", t.yes],
                    ["maybe", t.maybe],
                    ["no", t.no],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setAnswer(ev.id, { status: value })}
                    aria-pressed={ans.status === value}
                    className={`min-h-[56px] rounded-2xl border-2 px-2 py-3 text-base font-bold leading-tight transition ${
                      ans.status === value
                        ? value === "yes"
                          ? "border-[#2F6B3A] bg-[#2F6B3A] text-white"
                          : value === "no"
                            ? "border-[#B84A39] bg-[#B84A39] text-white"
                            : "border-[#C9BBA3] bg-[#C9BBA3] text-white"
                        : "border-[#E3D9C8] bg-[#FAF7F2] text-[#1A1714] hover:border-[#C9BBA3]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {ans.status !== "" && ans.status !== "no" && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="text-base font-semibold text-[#1A1714]">
                    {t.howMany}
                    <span className="mt-2 flex items-center gap-3">
                      <button
                        type="button"
                        aria-label={t.oneLess}
                        onClick={() =>
                          setAnswer(ev.id, { partyCount: Math.max(1, ans.partyCount - 1) })
                        }
                        className="h-12 w-12 rounded-full border-2 border-[#E3D9C8] bg-[#FAF7F2] text-2xl font-bold"
                      >
                        −
                      </button>
                      <span className="min-w-[2ch] text-center text-2xl font-bold tabular-nums">
                        {ans.partyCount}
                      </span>
                      <button
                        type="button"
                        aria-label={t.oneMore}
                        onClick={() =>
                          setAnswer(ev.id, {
                            partyCount: Math.min(
                              data.guest.partySize || 1,
                              ans.partyCount + 1
                            ),
                          })
                        }
                        className="h-12 w-12 rounded-full border-2 border-[#E3D9C8] bg-[#FAF7F2] text-2xl font-bold"
                      >
                        +
                      </button>
                    </span>
                  </label>
                  <label className="text-base font-semibold text-[#1A1714]">
                    {t.mealQuestion}
                    <select
                      value={ans.meal}
                      onChange={(e) => setAnswer(ev.id, { meal: e.target.value })}
                      className="mt-2 min-h-[48px] w-full rounded-2xl border-2 border-[#E3D9C8] bg-[#FAF7F2] px-3 text-base"
                    >
                      <option value="">{t.chooseOptional}</option>
                      {DIET_OPTIONS.map((d) => (
                        <option key={d.value} value={d.value}>
                          {d[lang]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
            </article>
          );
        })}
      </section>

      <section className="mt-6 rounded-3xl border border-[#E3D9C8] bg-white p-5 shadow-sm sm:p-6">
        <label className="block text-lg font-semibold text-[#1A1714]">
          {t.dietQuestion}
          <select
            value={diet}
            onChange={(e) => {
              setDiet(e.target.value);
              setSaved(false);
            }}
            className="mt-2 min-h-[52px] w-full rounded-2xl border-2 border-[#E3D9C8] bg-[#FAF7F2] px-3 text-base"
          >
            <option value="">{t.chooseOptional}</option>
            {DIET_OPTIONS.map((d) => (
              <option key={d.value} value={d.value}>
                {d[lang]}
              </option>
            ))}
          </select>
        </label>
        {diet === "allergy" && (
          <input
            type="text"
            value={dietNote}
            maxLength={60}
            onChange={(e) => {
              setDietNote(e.target.value);
              setSaved(false);
            }}
            placeholder={t.allergyPlaceholder}
            className="mt-3 min-h-[52px] w-full rounded-2xl border-2 border-[#E3D9C8] bg-[#FAF7F2] px-3 text-base"
          />
        )}

        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl bg-[#F1F5EA] p-4">
          <input
            type="checkbox"
            checked={whatsapp}
            onChange={(e) => {
              setWhatsapp(e.target.checked);
              setSaved(false);
            }}
            className="mt-1 h-6 w-6 shrink-0 accent-[#2F6B3A]"
          />
          <span className="text-base leading-relaxed text-[#3E4A33]">
            <strong>{t.whatsappTitle}</strong> {t.whatsappBody}
          </span>
        </label>
      </section>

      {error && (
        <p className="mt-4 rounded-2xl border border-[#B84A39]/40 bg-[#FDF0EC] p-4 text-base font-semibold text-[#8C3527]">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={saving}
        className="btn-invite mt-6 min-h-[60px] w-full rounded-full px-6 text-xl font-bold shadow-sm disabled:opacity-50"
      >
        {saving ? t.submitting : saved ? t.submitAgain : t.submit}
      </button>

      <p className="mt-5 text-center text-sm text-[#5A5348]">
        {t.footerNote}
      </p>
      <p className="pb-4 pt-3 text-center">
        <span className="font-script text-3xl text-[#5C0A1E]">AreOne</span>
        <span className="ml-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6D1F]">
          {t.brandTagline}
        </span>
      </p>
    </main>
  );
}
