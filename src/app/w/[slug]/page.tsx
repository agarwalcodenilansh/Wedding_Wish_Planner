import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
import {
  computeGoalProgress,
  formatWeddingDate,
  parseWeddingPhotos,
} from "@/lib/format";
import { resolveCardTemplate } from "@/lib/card-templates";
import { ensureDemoSeeded } from "@/lib/seed";
import {
  GuestWeddingClient,
  type PublicWeddingPayload,
} from "@/components/GuestWeddingClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const rows = await db
    .select()
    .from(weddings)
    .where(eq(weddings.slug, slug))
    .limit(1)
    .catch(() => []);
  if (rows.length === 0) {
    return { title: "AreOne — Shagun with meaning" };
  }
  const wedding = rows[0];
  const couple = `${wedding.partner1Name} & ${wedding.partner2Name}`;
  const template = resolveCardTemplate(wedding.cardTemplateId);
  const image = template.artwork ?? wedding.coverImage ?? undefined;
  const description = `${couple} ki shaadi — ${formatWeddingDate(
    wedding.weddingDate,
    "en"
  )}${wedding.venueName ? `, ${wedding.venueName}` : ""}. Karyakram, RSVP aur shagun, sab ek hi link par.`;
  return {
    title: `${couple} — AreOne Invitation`,
    description,
    openGraph: {
      title: `${couple} — AreOne Invitation`,
      description,
      type: "website",
      images: image ? [{ url: image, width: 900, height: 1200 }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${couple} — AreOne Invitation`,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function GuestWeddingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  await ensureDemoSeeded();
  const { slug } = await params;
  const sp = await searchParams;

  const weddingRows = await db
    .select()
    .from(weddings)
    .where(eq(weddings.slug, slug))
    .limit(1);

  if (weddingRows.length === 0) {
    notFound();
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

  const payload: PublicWeddingPayload = {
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
    goals: allGoals
      .filter((g) => g.status !== "hidden" && g.status !== "deleted")
      .map((goal) => {
        const goalClaims = allClaims.filter((c) => c.goalId === goal.id);
        const activeClaims = goalClaims.filter(
          (c) => c.status === "claimed" || c.status === "received"
        );
        const progress = computeGoalProgress(goal, goalClaims);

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
          receivedAmount: progress.receivedAmount,
          pledgedAmount: progress.pledgedAmount,
          totalCommitted: progress.totalCommitted,
          publicContributorCount:
            wedding.showNames || wedding.showAmounts
              ? progress.activeClaimCount
              : null,
          displayStatus: progress.displayStatus,
          canClaim: !wedding.isPaused && progress.canClaim,
          contributors: publicContributors,
        };
      }),
    receivedGifts: allReceived.map((item) => ({
      id: item.id,
      itemName: item.itemName,
      givenBy: wedding.showNames ? item.givenBy : null,
    })),
    events: allEvents,
    songs: allSongs,
  };

  return (
    <GuestWeddingClient
      initialData={payload}
      isPreview={sp.preview === "1"}
    />
  );
}
