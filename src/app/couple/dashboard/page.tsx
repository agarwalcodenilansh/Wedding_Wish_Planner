import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { claims, goals, receivedGifts, weddingChecklist, weddingEvents, weddingSongs } from "@/db/schema";
import { getCouplePrimaryWedding, getSessionCouple } from "@/lib/auth";
import { computeGoalProgress, isNeedsReview } from "@/lib/format";
import { CoupleDashboardClient } from "@/components/dashboard/CoupleDashboardClient";
import type { DashboardPayload } from "@/components/dashboard/types";

export const dynamic = "force-dynamic";

export default async function CoupleDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const couple = await getSessionCouple();
  if (!couple) {
    redirect("/couple/login");
  }

  const wedding = await getCouplePrimaryWedding(couple.id);
  if (!wedding) {
    redirect("/couple/setup");
  }

  const sp = await searchParams;

  const [allGoals, allClaims, allReceived, allEvents, allChecklist, allSongs] = await Promise.all([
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
      .from(weddingChecklist)
      .where(eq(weddingChecklist.weddingId, wedding.id))
      .orderBy(asc(weddingChecklist.sortOrder), asc(weddingChecklist.createdAt)),
    db
      .select()
      .from(weddingSongs)
      .where(eq(weddingSongs.weddingId, wedding.id))
      .orderBy(desc(weddingSongs.votes), desc(weddingSongs.createdAt)),
  ]);

  const activeGoals = allGoals
    .filter((g) => g.status !== "deleted")
    .map((goal) => {
      const goalClaims = allClaims.filter((c) => c.goalId === goal.id);
      const progress = computeGoalProgress(goal, goalClaims);
      return {
        id: goal.id,
        weddingId: goal.weddingId,
        title: goal.title,
        description: goal.description,
        image: goal.image,
        type: goal.type,
        targetAmount: goal.targetAmount,
        allowOverfund: goal.allowOverfund,
        status: goal.status,
        sortOrder: goal.sortOrder,
        receivedAmount: progress.receivedAmount,
        pledgedAmount: progress.pledgedAmount,
        totalCommitted: progress.totalCommitted,
        activeClaimCount: progress.activeClaimCount,
        displayStatus: progress.displayStatus,
        totalClaimsCount: goalClaims.length,
      };
    });

  const enrichedClaims = allClaims.map((c) => ({
    id: c.id,
    weddingId: c.weddingId,
    goalId: c.goalId,
    goalTitleSnapshot: c.goalTitleSnapshot,
    guestName: c.guestName,
    amount: c.amount,
    message: c.message,
    method: c.method,
    status: c.status,
    createdAt: c.createdAt.toISOString(),
    confirmedAt: c.confirmedAt ? c.confirmedAt.toISOString() : null,
    needsReview: isNeedsReview(c),
  }));

  const payload: DashboardPayload = {
    wedding: {
      id: wedding.id,
      coupleId: wedding.coupleId,
      slug: wedding.slug,
      partner1Name: wedding.partner1Name,
      partner2Name: wedding.partner2Name,
      weddingDate: wedding.weddingDate,
      story: wedding.story,
      coverImage: wedding.coverImage,
      currency: wedding.currency,
      timezone: wedding.timezone,
      upiId: wedding.upiId,
      upiQrImage: wedding.upiQrImage,
      paymentLink: wedding.paymentLink,
      bankDetails: wedding.bankDetails,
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
    couple: {
      id: couple.id,
      phone: couple.phone,
      email: couple.email,
    },
    goals: activeGoals,
    claims: enrichedClaims,
    receivedGifts: allReceived.map((r) => ({
      id: r.id,
      weddingId: r.weddingId,
      itemName: r.itemName,
      givenBy: r.givenBy,
      note: r.note,
      createdAt: r.createdAt.toISOString(),
    })),
    events: allEvents,
    checklist: allChecklist,
    songs: allSongs,
    summary: {
      totalReceived: allClaims
        .filter((c) => c.status === "received")
        .reduce((sum, c) => sum + (c.amount ?? 0), 0),
      totalPledged: allClaims
        .filter((c) => c.status === "claimed")
        .reduce((sum, c) => sum + (c.amount ?? 0), 0),
      activeClaimsCount: allClaims.filter(
        (c) => c.status === "claimed" || c.status === "received"
      ).length,
      totalClaimsCount: allClaims.length,
      needsReviewCount: enrichedClaims.filter((c) => c.needsReview).length,
    },
  };

  return (
    <CoupleDashboardClient
      initialData={payload}
      showWelcome={sp.welcome === "1"}
    />
  );
}
