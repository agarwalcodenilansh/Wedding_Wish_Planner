import { NextResponse } from "next/server";
import crypto from "crypto";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { guestEventRsvps, guests, weddingEvents, weddings } from "@/db/schema";
import { getSessionCouple } from "@/lib/auth";
import { sortWeddingEvents } from "@/lib/format";
import { normalizePhone, phoneErrorMessage } from "@/lib/phone";

const SIDES = new Set(["bride", "groom", "both"]);

async function ownedWedding(id: string, coupleId: string) {
  const rows = await db
    .select({ id: weddings.id })
    .from(weddings)
    .where(and(eq(weddings.id, id), eq(weddings.coupleId, coupleId)))
    .limit(1);
  return rows[0] ?? null;
}

/** List guests with their per-function RSVPs and per-event headcounts. */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    if (!(await ownedWedding(id, couple.id))) {
      return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
    }

    const guestRows = await db
      .select()
      .from(guests)
      .where(eq(guests.weddingId, id))
      .orderBy(asc(guests.side), asc(guests.name));

    const events = await db
      .select()
      .from(weddingEvents)
      .where(eq(weddingEvents.weddingId, id))
      .orderBy(asc(weddingEvents.sortOrder), asc(weddingEvents.time));

    const rsvps =
      guestRows.length === 0
        ? []
        : await db
            .select()
            .from(guestEventRsvps)
            .where(
              inArray(
                guestEventRsvps.guestId,
                guestRows.map((g) => g.id)
              )
            );

    // Per-function headcount: the number caterers/planners actually need.
    const headcountByEvent = events.map((event) => {
      const forEvent = rsvps.filter((r) => r.eventId === event.id);
      return {
        eventId: event.id,
        title: event.title,
        yesGuests: forEvent.filter((r) => r.status === "yes").length,
        yesHeadcount: forEvent
          .filter((r) => r.status === "yes")
          .reduce((sum, r) => sum + r.partyCount, 0),
        maybeHeadcount: forEvent
          .filter((r) => r.status === "maybe")
          .reduce((sum, r) => sum + r.partyCount, 0),
        noGuests: forEvent.filter((r) => r.status === "no").length,
        awaitingGuests: guestRows.length - forEvent.length,
      };
    });

    return NextResponse.json({
      guests: guestRows.map((guest) => ({
        ...guest,
        rsvps: rsvps.filter((r) => r.guestId === guest.id),
      })),
      events: sortWeddingEvents(events),
      headcountByEvent,
    });
  } catch (err) {
    console.error("GET guests error:", err);
    return NextResponse.json({ error: "Failed to fetch guests" }, { status: 500 });
  }
}

/** Add one guest. Returns the guest incl. personal invite token. */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    if (!(await ownedWedding(id, couple.id))) {
      return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const name = String(body.name ?? "").trim().slice(0, 120);
    if (!name) {
      return NextResponse.json({ error: "Guest name is required" }, { status: 400 });
    }

    const side = SIDES.has(body.side) ? body.side : "both";
    const partySizeRaw = Number(body.partySize ?? 1);
    const partySize =
      Number.isInteger(partySizeRaw) && partySizeRaw >= 1 && partySizeRaw <= 50
        ? partySizeRaw
        : 1;

    let phone: string | null = null;
    if (body.phone) {
      // Bare numbers are read only in the explicitly picked country;
      // +<country code> numbers carry their own. Never silent +91.
      const country =
        typeof body.country === "string" && body.country.trim()
          ? body.country.trim().toUpperCase()
          : null;
      phone = normalizePhone(String(body.phone), { defaultCountry: country });
      if (!phone) {
        return NextResponse.json(
          { error: phoneErrorMessage(country) },
          { status: 400 }
        );
      }
    }

    // Same phone twice in one wedding = duplicate invite links and
    // split RSVPs. Block with a pointer to the existing guest.
    if (phone) {
      const [existingGuest] = await db
        .select({ id: guests.id, name: guests.name })
        .from(guests)
        .where(and(eq(guests.weddingId, id), eq(guests.phone, phone)))
        .limit(1);
      if (existingGuest) {
        return NextResponse.json(
          {
            error: `A guest with this number already exists: ${existingGuest.name}. No duplicate was created.`,
            code: "DUPLICATE_GUEST",
            existingGuestId: existingGuest.id,
            existingGuestName: existingGuest.name,
          },
          { status: 409 }
        );
      }
    }

    const [guest] = await db
      .insert(guests)
      .values({
        weddingId: id,
        name,
        phone,
        side,
        relation: body.relation ? String(body.relation).trim().slice(0, 80) : null,
        groupName: body.groupName ? String(body.groupName).trim().slice(0, 80) : null,
        partySize,
        diet: body.diet ? String(body.diet).trim().slice(0, 80) : null,
        notes: body.notes ? String(body.notes).trim().slice(0, 400) : null,
        inviteToken: crypto.randomBytes(24).toString("base64url"),
      })
      .returning();

    return NextResponse.json({ ok: true, guest }, { status: 201 });
  } catch (err) {
    console.error("POST guests error:", err);
    return NextResponse.json({ error: "Failed to add guest" }, { status: 500 });
  }
}
