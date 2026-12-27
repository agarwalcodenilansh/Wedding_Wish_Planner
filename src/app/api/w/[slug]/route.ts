import { NextResponse } from "next/server";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  claims,
  goals,
  receivedGifts,
  weddingEvents,
  weddingSongs,
  weddings,
} from "@/db/schema";
import { sortWeddingEvents } from "@/lib/format";
import { publicGoalsView, publicWeddingView } from "@/lib/public-wedding";
import { ensureDemoSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await ensureDemoSeeded();
    const { slug } = await context.params;

    const weddingRows = await db
      .select()
      .from(weddings)
      .where(eq(weddings.slug, slug))
      .limit(1);

    if (weddingRows.length === 0) {
      return NextResponse.json(
        { error: "We couldn’t find this wedding page." },
        { status: 404 }
      );
    }

    const wedding = weddingRows[0];

    const [allGoals, allClaims, allReceived, allEvents, allSongs] = await Promise.all([
      db
        .select()
        .from(goals)
        .where(eq(goals.weddingId, wedding.id))
        .orderBy(asc(goals.sortOrder), asc(goals.createdAt)),
      db
        .select()
        .from(claims)
        .where(eq(claims.weddingId, wedding.id))
        .orderBy(desc(claims.createdAt)),
      db
        .select()
        .from(receivedGifts)
        .where(eq(receivedGifts.weddingId, wedding.id))
        .orderBy(desc(receivedGifts.createdAt)),
      db
        .select()
        .from(weddingEvents)
        .where(eq(weddingEvents.weddingId, wedding.id))
        .orderBy(asc(weddingEvents.sortOrder), asc(weddingEvents.time)),
      db
        .select()
        .from(weddingSongs)
        .where(eq(weddingSongs.weddingId, wedding.id))
        .orderBy(desc(weddingSongs.votes), desc(weddingSongs.createdAt)),
    ]);

    const visibleGoals = publicGoalsView(wedding, allGoals, allClaims);

    // Already received list: item names only unless couple turns on showNames (PRD Section 8 & 21.8)
    const publicReceivedGifts = allReceived.map((item) => ({
      id: item.id,
      itemName: item.itemName,
      givenBy: wedding.showNames ? item.givenBy : null,
    }));

    // Strict public projection: NO upiId, NO upiQrImage, NO messages,
    // NO couple phone, and no amounts at all when showAmounts is off.
    return NextResponse.json({
      wedding: publicWeddingView(wedding),
      goals: visibleGoals,
      receivedGifts: publicReceivedGifts,
      events: sortWeddingEvents(allEvents, wedding.weddingDate),
      songs: allSongs,
    });
  } catch (err) {
    console.error("GET /api/w/[slug] error:", err);
    return NextResponse.json(
      { error: "Unable to load wedding page right now." },
      { status: 500 }
    );
  }
}
