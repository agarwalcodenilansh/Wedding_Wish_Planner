import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { weddingSongs, weddings } from "@/db/schema";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const weddingRows = await db
      .select({ id: weddings.id })
      .from(weddings)
      .where(eq(weddings.slug, slug))
      .limit(1);

    if (weddingRows.length === 0) {
      return NextResponse.json({ error: "Wedding not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const artist = typeof body.artist === "string" ? body.artist.trim() : "";
    const requestedBy =
      typeof body.requestedBy === "string" ? body.requestedBy.trim() : "A Guest";

    if (!title || !artist) {
      return NextResponse.json(
        { error: "Song title and artist are required." },
        { status: 400 }
      );
    }

    const [inserted] = await db
      .insert(weddingSongs)
      .values({
        weddingId: weddingRows[0].id,
        title: title.slice(0, 100),
        artist: artist.slice(0, 100),
        requestedBy: requestedBy.slice(0, 60),
        votes: 1,
      })
      .returning();

    return NextResponse.json({ ok: true, song: inserted });
  } catch (err) {
    console.error("POST /api/w/[slug]/songs error:", err);
    return NextResponse.json(
      { error: "Could not add song request." },
      { status: 500 }
    );
  }
}
