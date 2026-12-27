import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { weddingSongs, weddings } from "@/db/schema";
import { isDemoSlug } from "@/lib/demo";

// Best-effort in-memory rate limit (per instance), same pattern as RSVP.
const hits = new Map<string, number[]>();
function rateLimited(key: string, max = 20, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

/**
 * Guest song request via the public wedding slug. This is intentionally
 * unauthenticated (guests have no login), so it is fenced: demo is
 * read-only, a hidden playlist accepts nothing, duplicates become a
 * vote instead of spam rows, and submissions are rate-limited.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;

    if (isDemoSlug(slug)) {
      return NextResponse.json(
        { error: "This is a demo wedding — song requests are disabled here." },
        { status: 403 }
      );
    }

    const weddingRows = await db
      .select({ id: weddings.id, showPlaylist: weddings.showPlaylist })
      .from(weddings)
      .where(eq(weddings.slug, slug))
      .limit(1);

    if (weddingRows.length === 0) {
      return NextResponse.json({ error: "Wedding not found." }, { status: 404 });
    }
    if (!weddingRows[0].showPlaylist) {
      return NextResponse.json(
        { error: "The couple has turned off song requests." },
        { status: 403 }
      );
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (rateLimited(`${slug}:${ip}`)) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again shortly." },
        { status: 429 }
      );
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

    const weddingId = weddingRows[0].id;

    // Same song again = a vote, not a duplicate row.
    const [existing] = await db
      .select()
      .from(weddingSongs)
      .where(
        and(
          eq(weddingSongs.weddingId, weddingId),
          sql`lower(${weddingSongs.title}) = lower(${title.slice(0, 100)})`,
          sql`lower(${weddingSongs.artist}) = lower(${artist.slice(0, 100)})`
        )
      )
      .limit(1);

    if (existing) {
      const [voted] = await db
        .update(weddingSongs)
        .set({ votes: sql`${weddingSongs.votes} + 1` })
        .where(eq(weddingSongs.id, existing.id))
        .returning();
      return NextResponse.json({ ok: true, song: voted, duplicate: true });
    }

    const [inserted] = await db
      .insert(weddingSongs)
      .values({
        weddingId,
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
