import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { goals, weddingEvents, weddingSongs } from "@/db/schema";
import { getCouplePrimaryWedding, getSessionCouple } from "@/lib/auth";
import { parseWeddingPhotos } from "@/lib/format";
import {
  PlannerStudio,
  type StudioEvent,
  type StudioGoal,
  type StudioSong,
} from "@/components/planner/PlannerStudio";

export const dynamic = "force-dynamic";

export default async function PlannerStudioPage() {
  const couple = await getSessionCouple();
  if (!couple) {
    redirect("/couple/login");
  }

  const wedding = await getCouplePrimaryWedding(couple.id);
  if (!wedding) {
    redirect("/couple/setup");
  }

  const [allGoals, allEvents, allSongs] = await Promise.all([
    db
      .select()
      .from(goals)
      .where(eq(goals.weddingId, wedding.id))
      .orderBy(asc(goals.sortOrder), asc(goals.createdAt)),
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

  const studioGoals: StudioGoal[] = allGoals
    .filter((goal) => goal.status !== "hidden" && goal.status !== "deleted")
    .map((goal) => ({
      id: goal.id,
      title: goal.title,
      description: goal.description,
      image: goal.image,
      type: goal.type,
      targetAmount: goal.targetAmount,
    }));

  const studioEvents: StudioEvent[] = allEvents.map((event) => ({
    id: event.id,
    time: event.time,
    title: event.title,
    location: event.location,
    description: event.description,
    icon: event.icon,
    sortOrder: event.sortOrder,
  }));

  const studioSongs: StudioSong[] = allSongs.map((song) => ({
    id: song.id,
    title: song.title,
    artist: song.artist,
    requestedBy: song.requestedBy,
    votes: song.votes,
  }));

  return (
    <PlannerStudio
      wedding={{
        id: wedding.id,
        slug: wedding.slug,
        partner1Name: wedding.partner1Name,
        partner2Name: wedding.partner2Name,
        weddingDate: wedding.weddingDate,
        story: wedding.story,
        coverImage: wedding.coverImage,
        photos: parseWeddingPhotos(wedding.photos),
        hashtag: wedding.hashtag,
        driveUrl: wedding.driveUrl,
        showPlaylist: wedding.showPlaylist,
        cardTemplateId: wedding.cardTemplateId,
        currency: wedding.currency,
        timezone: wedding.timezone,
      }}
      initialEvents={studioEvents}
      initialSongs={studioSongs}
      goals={studioGoals}
    />
  );
}
