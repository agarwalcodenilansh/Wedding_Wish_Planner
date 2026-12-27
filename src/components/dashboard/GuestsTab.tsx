"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, Link2, Plus, Users } from "lucide-react";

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
  "w-full rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] px-3.5 py-2.5 text-sm text-[#FAF7F0] placeholder:text-[#EEE7DA]/40";

export function GuestsTab({ weddingId }: { weddingId: string }) {
  const [data, setData] = useState<GuestsPayload | null>(null);
  const [sideFilter, setSideFilter] = useState<"all" | "bride" | "groom" | "both">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [side, setSide] = useState("both");
  const [partySize, setPartySize] = useState(1);
  const [diet, setDiet] = useState("");
  const [relation, setRelation] = useState("");
  const [groupName, setGroupName] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/weddings/${weddingId}/guests`, { cache: "no-store" });
    if (res.ok) setData((await res.json()) as GuestsPayload);
    else setError("Guests load nahi hue. Page refresh karke dekho.");
  }, [weddingId]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/weddings/${weddingId}/guests`, { cache: "no-store" })
      .then(async (res) => {
        if (cancelled) return;
        if (res.ok) setData((await res.json()) as GuestsPayload);
        else setError("Guests load nahi hue. Page refresh karke dekho.");
      })
      .catch(() => {
        if (!cancelled) setError("Guests load nahi hue. Page refresh karke dekho.");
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
          side,
          partySize,
          diet: diet || undefined,
          relation: relation.trim() || undefined,
          groupName: groupName.trim() || undefined,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(payload.error || "Guest add nahi hua.");
        return;
      }
      setName("");
      setPhone("");
      setPartySize(1);
      setDiet("");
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
      window.prompt("Invite link copy karo:", url);
    }
  }

  function rsvpSummary(guest: Guest) {
    if (!data || data.events.length === 0) return "Functions add karo pehle";
    if (guest.rsvps.length === 0) return "Jawab ka intezaar";
    return data.events
      .map((ev) => {
        const r = guest.rsvps.find((x) => x.eventId === ev.id);
        if (!r) return `${ev.title}: —`;
        const label = r.status === "yes" ? `Haan (${r.partyCount})` : r.status === "no" ? "Nahi" : "Shayad";
        return `${ev.title}: ${label}`;
      })
      .join(" · ");
  }

  return (
    <div className="space-y-6">
      {/* Per-function headcount */}
      <section>
        <h3 className="font-editorial text-2xl font-semibold text-[#FAF7F0]">
          Har function ka headcount
        </h3>
        <p className="mt-1 text-xs text-[#EEE7DA]/70">
          Caterer ko yahi number chahiye — har function ke liye alag.
        </p>
        {data && data.headcountByEvent.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.headcountByEvent.map((h) => (
              <div
                key={h.eventId}
                className="rounded-3xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-5"
              >
                <p className="font-editorial text-lg font-bold text-[#FAF7F0]">{h.title}</p>
                <p className="mt-2 text-3xl font-light tabular-nums text-[#A9BC96]">
                  {h.yesHeadcount}
                  <span className="ml-2 text-xs uppercase tracking-[0.14em] text-[#EEE7DA]/60">
                    pakke aa rahe
                  </span>
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#EEE7DA]/70">
                  Shayad: {h.maybeHeadcount} log · Nahi: {h.noGuests} parivaar · Jawab
                  baaki: {h.awaitingGuests} parivaar
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-3xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-5 text-sm text-[#EEE7DA]/70">
            Pehle Wedding Planner tab me functions (haldi, mehndi, sangeet…) add karo,
            phir yaha har function ka headcount dikhega.
          </p>
        )}
      </section>

      {/* Add guest */}
      <section className="rounded-3xl border border-[#B7A991]/60 bg-[#FAF7F0]/[0.06] p-5">
        <h4 className="flex items-center gap-2 text-sm font-bold text-[#FAF7F0]">
          <Plus className="h-4 w-4 text-[#B7A991]" /> Guest add karo
        </h4>
        <form onSubmit={handleAddGuest} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input className={inputCls} placeholder="Naam (e.g. Sharma Parivaar)" value={name} onChange={(e) => setName(e.target.value)} required />
          <input className={inputCls} placeholder="WhatsApp number (10 digit)" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <select className={inputCls} value={side} onChange={(e) => setSide(e.target.value)} aria-label="Side">
            <option value="bride" className="text-black">Ladki wale (Bride side)</option>
            <option value="groom" className="text-black">Ladke wale (Groom side)</option>
            <option value="both" className="text-black">Dono taraf</option>
          </select>
          <label className="text-xs text-[#EEE7DA]/70">
            Kul kitne log bulaye
            <input type="number" min={1} max={50} className={`${inputCls} mt-1`} value={partySize} onChange={(e) => setPartySize(Number(e.target.value) || 1)} />
          </label>
          <select className={inputCls} value={diet} onChange={(e) => setDiet(e.target.value)} aria-label="Khana">
            <option value="" className="text-black">Khana: pata nahi</option>
            <option value="veg" className="text-black">Shakahari (Veg)</option>
            <option value="jain" className="text-black">Jain</option>
            <option value="non-veg" className="text-black">Non-veg</option>
          </select>
          <input className={inputCls} placeholder="Rishta (e.g. Mamaji, College dost)" value={relation} onChange={(e) => setRelation(e.target.value)} />
          <input className={inputCls} placeholder="Group (e.g. Sharma family)" value={groupName} onChange={(e) => setGroupName(e.target.value)} />
          <button type="submit" disabled={saving} className="rounded-xl bg-[#85866B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#696B55] disabled:opacity-50 sm:col-span-2">
            {saving ? "Add ho raha hai…" : "Guest add karo + invite link banao"}
          </button>
        </form>
        {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
      </section>

      {/* Guest list */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h4 className="flex items-center gap-2 font-editorial text-xl font-semibold text-[#FAF7F0]">
            <Users className="h-5 w-5 text-[#B7A991]" />
            Guest list {data ? `(${data.guests.length})` : ""}
          </h4>
          <div className="flex gap-1.5">
            {(
              [
                ["all", "Sab"],
                ["bride", "Ladki wale"],
                ["groom", "Ladke wale"],
                ["both", "Dono"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSideFilter(id)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  sideFilter === id
                    ? "bg-[#85866B] text-white"
                    : "border border-[#FAF7F0]/15 text-[#EEE7DA]/70 hover:text-[#FAF7F0]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {!data ? (
          <p className="mt-4 text-sm text-[#EEE7DA]/70">Load ho raha hai…</p>
        ) : visibleGuests.length === 0 ? (
          <p className="mt-4 rounded-3xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-5 text-sm text-[#EEE7DA]/70">
            Is side ke guests abhi nahi hain. Upar se pehla guest add karo.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {visibleGuests.map((guest) => (
              <li
                key={guest.id}
                className="rounded-3xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-bold text-[#FAF7F0]">
                      {guest.name}
                      <span className="ml-2 rounded-full border border-[#B7A991]/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#B7A991]">
                        {guest.side === "bride" ? "Ladki wale" : guest.side === "groom" ? "Ladke wale" : "Dono"}
                      </span>
                      {guest.whatsappOptIn && (
                        <span className="ml-2 rounded-full border border-[#A9BC96]/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#A9BC96]">
                          WhatsApp updates ON
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-xs text-[#EEE7DA]/70">
                      {[
                        guest.phone,
                        `${guest.partySize} log bulaye`,
                        guest.relation,
                        guest.groupName,
                        guest.diet ? `Khana: ${guest.diet}` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#EEE7DA]/80">
                      {rsvpSummary(guest)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyInvite(guest)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#85866B] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#696B55]"
                  >
                    {copiedId === guest.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId === guest.id ? "Copy ho gaya" : "Invite link copy"}
                  </button>
                </div>
                <p className="mt-3 flex items-center gap-1.5 break-all text-[11px] text-[#EEE7DA]/45">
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
