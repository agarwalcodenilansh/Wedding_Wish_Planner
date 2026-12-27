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
import { formatWeddingDate, sortWeddingEvents } from "@/lib/format";
import { publicGoalsView, publicWeddingView } from "@/lib/public-wedding";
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
    return { title: "AreOne — Gifts with meaning" };
  }
  const wedding = rows[0];
  const couple = `${wedding.partner1Name} & ${wedding.partner2Name}`;
  const template = resolveCardTemplate(wedding.cardTemplateId);
  const image = template.artwork ?? wedding.coverImage ?? undefined;
  const description = `The wedding of ${couple} — ${formatWeddingDate(
    wedding.weddingDate,
    "en"
  )}${wedding.venueName ? `, ${wedding.venueName}` : ""}. Celebrations, RSVP and gifts, all on one link.`;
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
    wedding: publicWeddingView(wedding),
    goals: publicGoalsView(wedding, allGoals, allClaims),
    receivedGifts: allReceived.map((item) => ({
      id: item.id,
      itemName: item.itemName,
      givenBy: wedding.showNames ? item.givenBy : null,
    })),
    events: sortWeddingEvents(allEvents, wedding.weddingDate),
    songs: allSongs,
  };

  return (
    <GuestWeddingClient
      initialData={payload}
      isPreview={sp.preview === "1"}
    />
  );
}
