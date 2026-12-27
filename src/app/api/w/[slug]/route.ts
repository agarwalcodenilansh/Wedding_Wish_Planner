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
import { computeGoalProgress, parseWeddingPhotos } from "@/lib/format";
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

    const visibleGoals = allGoals
      .filter((g) => g.status !== "hidden" && g.status !== "deleted")
      .map((goal) => {
        const goalClaims = allClaims.filter((c) => c.goalId === goal.id);
        const activeClaims = goalClaims.filter(
          (c) => c.status === "claimed" || c.status === "received"
        );
        const progress = computeGoalProgress(goal, goalClaims);

        // Privacy enforcement (PRD Section 8 & 20.3):
        // Never expose personal messages. Only expose names/amounts if toggles are enabled.
        const publicContributors =
          wedding.showNames || wedding.showAmounts
            ? activeClaims.map((c) => ({
                id: c.id,
                name: wedding.showNames ? c.guestName : null,
                amount: wedding.showAmounts ? c.amount : null,
                status: c.status,
              }))
            : [];

        return {
          id: goal.id,
          title: goal.title,
          description: goal.description,
          image: goal.image,
          type: goal.type,
          targetAmount: goal.targetAmount,
          allowOverfund: goal.allowOverfund,
          sortOrder: goal.sortOrder,
          receivedAmount: progress.receivedAmount,
          pledgedAmount: progress.pledgedAmount,
          totalCommitted: progress.totalCommitted,
          // Open goal contributor count shown ONLY if couple allows names or amounts (PRD 20.3)
          publicContributorCount:
            wedding.showNames || wedding.showAmounts
              ? progress.activeClaimCount
              : null,
          displayStatus: progress.displayStatus,
          canClaim: !wedding.isPaused && progress.canClaim,
          contributors: publicContributors,
        };
      });

    // Already received list: item names only unless couple turns on showNames (PRD Section 8 & 21.8)
    const publicReceivedGifts = allReceived.map((item) => ({
      id: item.id,
      itemName: item.itemName,
      givenBy: wedding.showNames ? item.givenBy : null,
    }));

    // Strict public projection: NO upiId, NO upiQrImage, NO messages, NO couple phone
    return NextResponse.json({
      wedding: {
        slug: wedding.slug,
        partner1Name: wedding.partner1Name,
        partner2Name: wedding.partner2Name,
        weddingDate: wedding.weddingDate,
        story: wedding.story,
        coverImage: wedding.coverImage,
        photos: parseWeddingPhotos(wedding.photos),
        showNames: wedding.showNames,
        showAmounts: wedding.showAmounts,
        allowAnonymous: wedding.allowAnonymous,
        isPaused: wedding.isPaused,
        language: wedding.language,
        hashtag: wedding.hashtag,
        venueName: wedding.venueName,
        venueAddress: wedding.venueAddress,
        spotifyUrl: wedding.spotifyUrl,
        driveUrl: wedding.driveUrl,
        showPlaylist: wedding.showPlaylist,
      cardTemplateId: wedding.cardTemplateId,
      },
      goals: visibleGoals,
      receivedGifts: publicReceivedGifts,
      events: allEvents,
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
