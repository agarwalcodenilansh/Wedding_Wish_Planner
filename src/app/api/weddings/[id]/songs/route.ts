import { NextResponse } from "next/server";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { weddingSongs } from "@/db/schema";
import { getOwnedWedding, getSessionCouple } from "@/lib/auth";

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
    if (!(await getOwnedWedding(id, couple.id))) {
      return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
    }
    const songs = await db
      .select()
      .from(weddingSongs)
      .where(eq(weddingSongs.weddingId, id))
      .orderBy(desc(weddingSongs.votes), desc(weddingSongs.createdAt));
    return NextResponse.json({ songs });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch songs" }, { status: 500 });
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
    if (!(await getOwnedWedding(id, couple.id))) {
      return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
    }
    const body = await request.json().catch(() => ({}));
    const { songId, action } = body;

    if (action === "upvote" && songId) {
      await db
        .update(weddingSongs)
        .set({ votes: sql`${weddingSongs.votes} + 1` })
        .where(
          and(eq(weddingSongs.id, songId), eq(weddingSongs.weddingId, id))
        );
      return NextResponse.json({ ok: true });
    }

    if (!body.title || !body.artist) {
      return NextResponse.json({ error: "Title and artist required" }, { status: 400 });
    }

    const [song] = await db
      .insert(weddingSongs)
      .values({
        weddingId: id,
        title: String(body.title).trim().slice(0, 100),
        artist: String(body.artist).trim().slice(0, 100),
        requestedBy: body.requestedBy ? String(body.requestedBy).trim() : "Couple",
        votes: 1,
      })
      .returning();

    return NextResponse.json({ ok: true, song });
  } catch (err) {
    return NextResponse.json({ error: "Failed to add song" }, { status: 500 });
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
    if (!(await getOwnedWedding(id, couple.id))) {
      return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
    }
    const { searchParams } = new URL(request.url);
    const songId = searchParams.get("songId");
    if (!songId) {
      return NextResponse.json({ error: "Song ID required" }, { status: 400 });
    }

    await db
      .delete(weddingSongs)
      .where(and(eq(weddingSongs.id, songId), eq(weddingSongs.weddingId, id)));

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: "Failed to delete song" }, { status: 500 });
  }
}
