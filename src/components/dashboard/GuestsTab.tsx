"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, Link2, Plus, Users } from "lucide-react";
import { DIET_OPTIONS, dietLabel, sideLabel } from "@/lib/cultural";
import { PHONE_COUNTRIES, displayPhone } from "@/lib/phone";

interface GuestRsvp {
  id: string;
  eventId: string;
  status: string;
  partyCount: number;
  mealPreference: string | null;
}

interface Guest {
  id: string;
  name: string;
  phone: string | null;
  side: string;
  relation: string | null;
  groupName: string | null;
  partySize: number;
  diet: string | null;
  inviteToken: string;
  whatsappOptIn: boolean;
  rsvps: GuestRsvp[];
}

interface Headcount {
  eventId: string;
  title: string;
  yesGuests: number;
  yesHeadcount: number;
  maybeHeadcount: number;
  noGuests: number;
  awaitingGuests: number;
}

interface GuestsPayload {
  guests: Guest[];
  events: { id: string; title: string; eventDate: string | null; time: string }[];
  headcountByEvent: Headcount[];
}

const inputCls =
  "w-full rounded-xl border border-[#1A1714]/12 bg-white px-3.5 py-2.5 text-sm text-[#1A1714] placeholder:text-[#5A5348]";

export function GuestsTab({
  weddingId,
  partner1Name = "Partner 1",
  partner2Name = "Partner 2",
}: {
  weddingId: string;
  partner1Name?: string;
  partner2Name?: string;
}) {
  const sideName = (side: string) => sideLabel(side, partner1Name, partner2Name);
  const [data, setData] = useState<GuestsPayload | null>(null);
  const [sideFilter, setSideFilter] = useState<"all" | "bride" | "groom" | "both">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("IN");
  const [dietNote, setDietNote] = useState("");
  const [side, setSide] = useState("both");
  const [partySize, setPartySize] = useState(1);
  const [diet, setDiet] = useState("");
  const [relation, setRelation] = useState("");
  const [groupName, setGroupName] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/weddings/${weddingId}/guests`, { cache: "no-store" });
    if (res.ok) setData((await res.json()) as GuestsPayload);
    else setError("Guests could not load. Please refresh the page.");
  }, [weddingId]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/weddings/${weddingId}/guests`, { cache: "no-store" })
      .then(async (res) => {
        if (cancelled) return;
        if (res.ok) setData((await res.json()) as GuestsPayload);
        else setError("Guests could not load. Please refresh the page.");
      })
      .catch(() => {
        if (!cancelled) setError("Guests could not load. Please refresh the page.");
      });
    return () => {
      cancelled = true;
    };
  }, [weddingId]);

  const visibleGuests = useMemo(
    () =>
      (data?.guests ?? []).filter(
        (g) => sideFilter === "all" || g.side === sideFilter
      ),
    [data, sideFilter]
  );

  async function handleAddGuest(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/weddings/${weddingId}/guests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim() || undefined,
          country,
          side,
          partySize,
          diet:
            diet === "allergy" && dietNote.trim()
              ? `allergy: ${dietNote.trim()}`
              : diet || undefined,
          relation: relation.trim() || undefined,
          groupName: groupName.trim() || undefined,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(payload.error || "Guest could not be added.");
        return;
      }
      setName("");
      setPhone("");
      setPartySize(1);
      setDiet("");
      setDietNote("");
      setRelation("");
      setGroupName("");
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function copyInvite(guest: Guest) {
    const url = `${window.location.origin}/invite/${guest.inviteToken}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(guest.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      window.prompt("Copy the invite link:", url);
    }
  }

  function rsvpSummary(guest: Guest) {
    if (!data || data.events.length === 0) return "Add celebrations first";
    if (guest.rsvps.length === 0) return "Awaiting reply";
    return data.events
      .map((ev) => {
        const r = guest.rsvps.find((x) => x.eventId === ev.id);
        if (!r) return `${ev.title}: —`;
        const label = r.status === "yes" ? `Yes (${r.partyCount})` : r.status === "no" ? "No" : "Maybe";
        return `${ev.title}: ${label}`;
      })
      .join(" · ");
  }

  return (
    <div className="space-y-6">
      {/* Per-function headcount */}
      <section>
        <h3 className="font-editorial text-2xl font-semibold text-[#1A1714]">
          Headcount for every celebration
        </h3>
        <p className="mt-1 text-xs text-[#5A5348]">
          The number your caterer actually needs — separately for each celebration.
        </p>
        {data && data.headcountByEvent.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.headcountByEvent.map((h) => (
              <div
                key={h.eventId}
                className="rounded-3xl border border-[#1A1714]/12 bg-white p-5"
              >
                <p className="font-editorial text-lg font-bold text-[#1A1714]">{h.title}</p>
                <p className="mt-2 text-3xl font-light tabular-nums text-[#2F6B3A]">
                  {h.yesHeadcount}
                  <span className="ml-2 text-xs uppercase tracking-[0.14em] text-[#5A5348]">
                    confirmed coming
                  </span>
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#5A5348]">
                  Maybe: {h.maybeHeadcount} people · No: {h.noGuests} parties · Awaiting
                  reply: {h.awaitingGuests} parties
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-3xl border border-[#1A1714]/12 bg-white p-5 text-sm text-[#5A5348]">
            Add your celebrations (haldi, mehndi, sangeet, ceremony…) in the Wedding
            Planner tab first, then each celebration&apos;s headcount appears here.
          </p>
        )}
      </section>

      {/* Add guest */}
      <section className="rounded-3xl border border-[#C9BBA3]/60 bg-white p-5">
        <h4 className="flex items-center gap-2 text-sm font-bold text-[#1A1714]">
          <Plus className="h-4 w-4 text-[#8A6D1F]" /> Add a guest
        </h4>
        <form onSubmit={handleAddGuest} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input className={inputCls} placeholder="Name (e.g. Sharma family)" value={name} onChange={(e) => setName(e.target.value)} required />
          <span className="flex gap-2">
            <select
              className={`${inputCls} max-w-[118px]`}
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              aria-label="Guest phone country"
            >
              {PHONE_COUNTRIES.map((c) => (
                <option key={c.code} value={c.code} className="text-black">
                  {c.code} +{c.dialCode}
                </option>
              ))}
            </select>
            <input className={inputCls} placeholder="WhatsApp number" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </span>
          <select className={inputCls} value={side} onChange={(e) => setSide(e.target.value)} aria-label="Side">
            <option value="bride" className="text-black">{sideName("bride")}</option>
            <option value="groom" className="text-black">{sideName("groom")}</option>
            <option value="both" className="text-black">{sideName("both")}</option>
          </select>
          <label className="text-xs text-[#5A5348]">
            How many invited
            <input type="number" min={1} max={50} className={`${inputCls} mt-1`} value={partySize} onChange={(e) => setPartySize(Number(e.target.value) || 1)} />
          </label>
          <select className={inputCls} value={diet} onChange={(e) => setDiet(e.target.value)} aria-label="Food preference">
            <option value="" className="text-black">Food: not known yet</option>
            {DIET_OPTIONS.map((d) => (
              <option key={d.value} value={d.value} className="text-black">
                {d.en}
              </option>
            ))}
          </select>
          {diet === "allergy" && (
            <input className={inputCls} placeholder="Allergy / need (e.g. peanut allergy)" value={dietNote} onChange={(e) => setDietNote(e.target.value)} />
          )}
          <input className={inputCls} placeholder="Relation (e.g. Mamaji, college friends)" value={relation} onChange={(e) => setRelation(e.target.value)} />
          <input className={inputCls} placeholder="Group (e.g. Sharma family)" value={groupName} onChange={(e) => setGroupName(e.target.value)} />
          <button type="submit" disabled={saving} className="rounded-xl bg-[#1A1714] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1A1714] disabled:opacity-50 sm:col-span-2">
            {saving ? "Add ho raha hai…" : "Add a guest + invite link banao"}
          </button>
        </form>
        {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
      </section>

      {/* Guest list */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h4 className="flex items-center gap-2 font-editorial text-xl font-semibold text-[#1A1714]">
            <Users className="h-5 w-5 text-[#8A6D1F]" />
            Guest list {data ? `(${data.guests.length})` : ""}
          </h4>
          <div className="flex gap-1.5">
            {(
              [
                ["all", "All"],
                ["bride", sideName("bride")],
                ["groom", sideName("groom")],
                ["both", sideName("both")],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSideFilter(id)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  sideFilter === id
                    ? "bg-[#1A1714] text-white"
                    : "border border-[#1A1714]/15 text-[#5A5348] hover:text-[#1A1714]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {!data ? (
          <p className="mt-4 text-sm text-[#5A5348]">Loading…</p>
        ) : visibleGuests.length === 0 ? (
          <p className="mt-4 rounded-3xl border border-[#1A1714]/12 bg-white p-5 text-sm text-[#5A5348]">
            No guests on this side yet. Add the first one above.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {visibleGuests.map((guest) => (
              <li
                key={guest.id}
                className="rounded-3xl border border-[#1A1714]/12 bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-bold text-[#1A1714]">
                      {guest.name}
                      <span className="ml-2 rounded-full border border-[#C9BBA3]/40 px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#8A6D1F]">
                        {sideName(guest.side)}
                      </span>
                      {guest.whatsappOptIn && (
                        <span className="ml-2 rounded-full border border-[#2F6B3A]/40 px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#2F6B3A]">
                          WhatsApp updates ON
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-xs text-[#5A5348]">
                      {[
                        guest.phone ? displayPhone(guest.phone) : null,
                        `${guest.partySize} invited`,
                        guest.relation,
                        guest.groupName,
                        guest.diet ? `Food: ${dietLabel(guest.diet)}` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#5A5348]">
                      {rsvpSummary(guest)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyInvite(guest)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#1A1714] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1A1714]"
                  >
                    {copiedId === guest.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId === guest.id ? "Copied" : "Copy invite link"}
                  </button>
                </div>
                <p className="mt-3 flex items-center gap-1.5 break-all text-xs text-[#5A5348]">
                  <Link2 className="h-3 w-3 shrink-0" />
                  /invite/{guest.inviteToken}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
