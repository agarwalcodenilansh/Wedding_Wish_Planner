import { NextResponse } from "next/server";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { guestEventRsvps, guests, weddingEvents, weddings } from "@/db/schema";
import { sortWeddingEvents } from "@/lib/format";

/**
 * Guest RSVP via personal invite token — no OTP, no login.
 * The token identifies exactly one guest; responses only ever
 * contain that guest's own data, never other guests'.
 */

const STATUSES = new Set(["yes", "no", "maybe"]);

// Best-effort in-memory rate limit (per instance). Move to a shared
// store when running multiple instances.
const hits = new Map<string, number[]>();
function rateLimited(key: string, max = 30, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

async function guestByToken(token: string) {
  if (!token || token.length < 20 || token.length > 80) return null;
  const rows = await db
    .select()
    .from(guests)
    .where(eq(guests.inviteToken, token))
    .limit(1);
  return rows[0] ?? null;
}

/** What this guest sees: their invite, the functions, their answers. */
export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const guest = await guestByToken(token);
    if (!guest) {
      return NextResponse.json({ error: "Invite not found" }, { status: 404 });
    }

    const [wedding] = await db
      .select({
        partner1Name: weddings.partner1Name,
        partner2Name: weddings.partner2Name,
        weddingDate: weddings.weddingDate,
        slug: weddings.slug,
        language: weddings.language,
        timezone: weddings.timezone,
      })
      .from(weddings)
      .where(eq(weddings.id, guest.weddingId))
      .limit(1);

    const events = await db
      .select()
      .from(weddingEvents)
      .where(eq(weddingEvents.weddingId, guest.weddingId))
      .orderBy(asc(weddingEvents.sortOrder), asc(weddingEvents.time));

    const rsvps = await db
      .select()
      .from(guestEventRsvps)
      .where(eq(guestEventRsvps.guestId, guest.id));

    return NextResponse.json({
      guest: {
        name: guest.name,
        side: guest.side,
        partySize: guest.partySize,
        diet: guest.diet,
        whatsappOptIn: guest.whatsappOptIn,
      },
      wedding,
      events: sortWeddingEvents(events, wedding?.weddingDate),
      rsvps,
    });
  } catch (err) {
    console.error("GET guest rsvp error:", err);
    return NextResponse.json({ error: "Failed to load invite" }, { status: 500 });
  }
}

/**
 * Submit per-function responses.
 * Body: { responses: [{ eventId, status, partyCount?, mealPreference? }],
 *         whatsappOptIn?: boolean, diet?: string }
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const guest = await guestByToken(token);
    if (!guest) {
      return NextResponse.json({ error: "Invite not found" }, { status: 404 });
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (rateLimited(`${guest.id}:${ip}`)) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again shortly." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const responses = Array.isArray(body.responses) ? body.responses : [];
    if (responses.length === 0 || responses.length > 20) {
      return NextResponse.json(
        { error: "Please respond to at least one function." },
        { status: 400 }
      );
    }

    // Only events of this guest's wedding are valid targets.
    const eventIds = responses.map((r: { eventId?: unknown }) => String(r.eventId ?? ""));
    const validEvents = await db
      .select({ id: weddingEvents.id })
      .from(weddingEvents)
      .where(
        and(
          eq(weddingEvents.weddingId, guest.weddingId),
          inArray(weddingEvents.id, eventIds)
        )
      );
    const validIds = new Set(validEvents.map((e) => e.id));

    const now = new Date();
    const saved = await db.transaction(async (tx) => {
      const out = [];
      for (const r of responses) {
        const eventId = String(r.eventId ?? "");
        if (!validIds.has(eventId)) continue;
        const status = STATUSES.has(r.status) ? r.status : "maybe";
        // Cap at the invited party size: a guest invited as 2 cannot
        // RSVP 50 and wreck the caterer's headcount.
        const partyRaw = Number(r.partyCount ?? guest.partySize);
        const invitedMax = Math.max(1, Math.min(guest.partySize, 50));
        const partyCount =
          status === "no"
            ? 0
            : Number.isInteger(partyRaw) && partyRaw >= 1
              ? Math.min(partyRaw, invitedMax)
              : invitedMax;
        const mealPreference = r.mealPreference
          ? String(r.mealPreference).trim().slice(0, 80)
          : null;

        const [row] = await tx
          .insert(guestEventRsvps)
          .values({
            guestId: guest.id,
            eventId,
            status,
            partyCount,
            mealPreference,
            respondedAt: now,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [guestEventRsvps.guestId, guestEventRsvps.eventId],
            set: { status, partyCount, mealPreference, respondedAt: now, updatedAt: now },
          })
          .returning();
        out.push(row);
      }
      return out;
    });

    if (saved.length === 0) {
      return NextResponse.json({ error: "No valid functions in response." }, { status: 400 });
    }

    // WhatsApp opt-in + diet live on the guest record.
    const guestUpdates: Partial<typeof guests.$inferInsert> = { updatedAt: now };
    if (typeof body.whatsappOptIn === "boolean") {
      guestUpdates.whatsappOptIn = body.whatsappOptIn;
      guestUpdates.whatsappOptInAt = body.whatsappOptIn ? now : null;
    }
    if (typeof body.diet === "string" && body.diet.trim()) {
      guestUpdates.diet = body.diet.trim().slice(0, 80);
    }
    await db.update(guests).set(guestUpdates).where(eq(guests.id, guest.id));

    return NextResponse.json({ ok: true, rsvps: saved });
  } catch (err) {
    console.error("POST guest rsvp error:", err);
    return NextResponse.json({ error: "Failed to save RSVP" }, { status: 500 });
  }
}
