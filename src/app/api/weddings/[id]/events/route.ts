import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { weddingEvents, weddings } from "@/db/schema";
import { getSessionCouple } from "@/lib/auth";
import {
  isPastCalendarDate,
  isValidCalendarDate,
  isValidEventTime,
  sortWeddingEvents,
} from "@/lib/format";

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
    const owned = await db
      .select({ id: weddings.id })
      .from(weddings)
      .where(and(eq(weddings.id, id), eq(weddings.coupleId, couple.id)))
      .limit(1);
    if (owned.length === 0) {
      return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
    }
    const events = await db
      .select()
      .from(weddingEvents)
      .where(eq(weddingEvents.weddingId, id))
      .orderBy(asc(weddingEvents.sortOrder), asc(weddingEvents.time));
    return NextResponse.json({ events: sortWeddingEvents(events) });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch events" }, { status: 500 });
  }
}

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
    const wedding = await db
      .select({ id: weddings.id })
      .from(weddings)
      .where(and(eq(weddings.id, id), eq(weddings.coupleId, couple.id)))
      .limit(1);

    if (wedding.length === 0) {
      return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    if (!body.time || !body.title) {
      return NextResponse.json(
        { error: "Time and title are required" },
        { status: 400 }
      );
    }
    if (!isValidEventTime(String(body.time))) {
      return NextResponse.json(
        { error: "Please enter a valid event time (HH:MM)." },
        { status: 400 }
      );
    }
    if (body.eventDate) {
      const eventDate = String(body.eventDate).trim();
      if (!isValidCalendarDate(eventDate)) {
        return NextResponse.json(
          { error: "Please pick a real event date." },
          { status: 400 }
        );
      }
      if (isPastCalendarDate(eventDate)) {
        return NextResponse.json(
          { error: "This event date is in the past." },
          { status: 400 }
        );
      }
    }

    const [event] = await db
      .insert(weddingEvents)
      .values({
        weddingId: id,
        time: String(body.time).trim(),
        title: String(body.title).trim(),
        eventDate: body.eventDate ? String(body.eventDate).trim().slice(0, 20) : null,
        location: body.location ? String(body.location).trim() : null,
        venueAddress: body.venueAddress ? String(body.venueAddress).trim().slice(0, 300) : null,
        mapUrl: body.mapUrl ? String(body.mapUrl).trim().slice(0, 500) : null,
        dressCode: body.dressCode ? String(body.dressCode).trim().slice(0, 120) : null,
        description: body.description ? String(body.description).trim() : null,
        icon: body.icon ? String(body.icon).trim() : "ceremony",
        sortOrder: typeof body.sortOrder === "number" ? body.sortOrder : 0,
      })
      .returning();

    return NextResponse.json({ ok: true, event });
  } catch (err) {
    return NextResponse.json({ error: "Failed to add event" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    if (!body.eventId) {
      return NextResponse.json({ error: "Event ID required" }, { status: 400 });
    }

    const owned = await db
      .select({ id: weddings.id })
      .from(weddings)
      .where(and(eq(weddings.id, id), eq(weddings.coupleId, couple.id)))
      .limit(1);
    if (owned.length === 0) {
      return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
    }

    const updates: Partial<typeof weddingEvents.$inferInsert> = {};
    if (typeof body.time === "string" && body.time.trim()) {
      if (!isValidEventTime(body.time)) {
        return NextResponse.json(
          { error: "Please enter a valid event time (HH:MM)." },
          { status: 400 }
        );
      }
      updates.time = body.time.trim().slice(0, 20);
    }
    if (typeof body.title === "string" && body.title.trim()) {
      updates.title = body.title.trim().slice(0, 120);
    }
    if (body.location !== undefined) {
      updates.location = body.location ? String(body.location).trim().slice(0, 160) : null;
    }
    if (body.description !== undefined) {
      updates.description = body.description
        ? String(body.description).trim().slice(0, 400)
        : null;
    }
    if (body.eventDate !== undefined) {
      if (body.eventDate) {
        const eventDate = String(body.eventDate).trim();
        if (!isValidCalendarDate(eventDate)) {
          return NextResponse.json(
            { error: "Please pick a real event date." },
            { status: 400 }
          );
        }
        if (isPastCalendarDate(eventDate)) {
          // Allow keeping an already-past date unchanged; reject
          // moving an event into the past.
          const [current] = await db
            .select({ eventDate: weddingEvents.eventDate })
            .from(weddingEvents)
            .where(
              and(eq(weddingEvents.id, body.eventId), eq(weddingEvents.weddingId, id))
            )
            .limit(1);
          if (current?.eventDate !== eventDate) {
            return NextResponse.json(
              { error: "This event date is in the past." },
              { status: 400 }
            );
          }
        }
        updates.eventDate = eventDate;
      } else {
        updates.eventDate = null;
      }
    }
    if (body.venueAddress !== undefined) {
      updates.venueAddress = body.venueAddress ? String(body.venueAddress).trim().slice(0, 300) : null;
    }
    if (body.mapUrl !== undefined) {
      updates.mapUrl = body.mapUrl ? String(body.mapUrl).trim().slice(0, 500) : null;
    }
    if (body.dressCode !== undefined) {
      updates.dressCode = body.dressCode ? String(body.dressCode).trim().slice(0, 120) : null;
    }
    if (typeof body.icon === "string") {
      updates.icon = body.icon.trim();
    }

    const [event] = await db
      .update(weddingEvents)
      .set(updates)
      .where(and(eq(weddingEvents.id, body.eventId), eq(weddingEvents.weddingId, id)))
      .returning();

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, event });
  } catch (err) {
    return NextResponse.json({ error: "Failed to update event" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    const owned = await db
      .select({ id: weddings.id })
      .from(weddings)
      .where(and(eq(weddings.id, id), eq(weddings.coupleId, couple.id)))
      .limit(1);
    if (owned.length === 0) {
      return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
    }
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get("eventId");
    if (!eventId) {
      return NextResponse.json({ error: "Event ID required" }, { status: 400 });
    }

    await db
      .delete(weddingEvents)
      .where(
        and(eq(weddingEvents.id, eventId), eq(weddingEvents.weddingId, id))
      );

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: "Failed to delete event" }, { status: 500 });
  }
}
