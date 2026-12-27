import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  couples,
  weddings,
  goals,
  claims,
  receivedGifts,
  weddingEvents,
  weddingChecklist,
  weddingSongs,
} from "@/db/schema";

import { DEMO_SLUG, DEMO_UPI_ID } from "@/lib/demo";

export { DEMO_SLUG };
export const DEMO_PHONE = "+919876543210";

let seedPromise: Promise<void> | null = null;

export async function ensureDemoSeeded(): Promise<void> {
  // Never seed in production: a demo wedding with sample goals must not
  // appear on a live deployment (and must never collect real money —
  // claims/payment for the demo slug are blocked in the claims API).
  if (process.env.NODE_ENV === "production") return;
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      console.error("Seed check failed:", err);
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  // The public demo wedding is identified by slug, not by phone: locally,
  // seed-local.mjs uses the same demo phone for the Aarav/Diya wedding,
  // and the landing "Demo dekho" link must never 404.
  const existingWedding = await db
    .select()
    .from(weddings)
    .where(eq(weddings.slug, DEMO_SLUG))
    .limit(1);

  if (existingWedding.length === 0) {
    await seedDemoWedding();
    return;
  }

  const wedding = existingWedding[0];
  await db
    .update(weddings)
    .set({
      // The demo must never show a payable UPI id, even if it was
      // seeded before this guard existed.
      upiId: DEMO_UPI_ID,
      upiQrImage: null,
      hashtag: wedding.hashtag || "PriyaAndRohan",
      venueName: wedding.venueName || "The Tamarind Tree, Bengaluru",
      venueAddress: wedding.venueAddress || "Avalahalli, Kanakapura Road, Bengaluru",
      spotifyUrl: wedding.spotifyUrl || "https://open.spotify.com",
      cardTemplateId: wedding.cardTemplateId || "shaadi-pheras",
    })
    .where(eq(weddings.id, wedding.id));

  const [eventsCount] = await db
    .select({ total: count() })
    .from(weddingEvents)
    .where(eq(weddingEvents.weddingId, wedding.id));

  if (Number(eventsCount.total) === 0) {
    await seedPlannerItems(wedding.id);
  }
}

export async function seedPlannerItems(weddingId: string): Promise<void> {
  await db.insert(weddingEvents).values([
    {
      weddingId,
      time: "15:00",
      title: "Location Arrival & Welcome Drinks",
      location: "The Courtyard",
      description: "Sip on fresh coconut water & tender hibiscus cooler as you arrive.",
      icon: "arrival",
      sortOrder: 0,
    },
    {
      weddingId,
      time: "16:30",
      title: "Varmala & Wedding Ceremony",
      location: "The Sacred Mandap",
      description: "Under the shade of ancient tamarind trees with live acoustic shehnai.",
      icon: "ceremony",
      sortOrder: 1,
    },
    {
      weddingId,
      time: "18:00",
      title: "Sunset Toast & High Tea",
      location: "Banyan Lawn",
      description: "Sparkling cider, warm masala chai, and sweet memories.",
      icon: "toast",
      sortOrder: 2,
    },
    {
      weddingId,
      time: "19:30",
      title: "Royal Dinner Feast",
      location: "The Glass Pavilion",
      description: "A seated multi-course dinner celebrating regional flavors.",
      icon: "dinner",
      sortOrder: 3,
    },
    {
      weddingId,
      time: "21:30",
      title: "Sangeet, Dance & Afterparty",
      location: "The Amphitheatre",
      description: "Bring your dancing shoes for dhol, music, and late-night snacks!",
      icon: "party",
      sortOrder: 4,
    },
  ]);

  await db.insert(weddingChecklist).values([
    {
      weddingId,
      title: "Send Save the Date & AreOne QR",
      category: "invites",
      dueDate: "Done",
      completed: true,
      sortOrder: 0,
    },
    {
      weddingId,
      title: "Confirm Floral Mandap & Decor Concept",
      category: "venue",
      dueDate: "Done",
      completed: true,
      sortOrder: 1,
    },
    {
      weddingId,
      title: "Menu Tasting & Regional Sweets Selection",
      category: "vendor",
      dueDate: "2 weeks before",
      completed: true,
      sortOrder: 2,
    },
    {
      weddingId,
      title: "Photographer & Drone Shoot Timeline",
      category: "vendor",
      dueDate: "1 week before",
      completed: true,
      sortOrder: 3,
    },
    {
      weddingId,
      title: "Curate Sangeet & Afterparty Playlist",
      category: "music",
      dueDate: "5 days before",
      completed: false,
      sortOrder: 4,
    },
    {
      weddingId,
      title: "Finalize Seating Chart & Name Place Cards",
      category: "ceremony",
      dueDate: "3 days before",
      completed: false,
      sortOrder: 5,
    },
    {
      weddingId,
      title: "Pack Wedding Day Emergency & Beauty Kit",
      category: "attire",
      dueDate: "1 day before",
      completed: false,
      sortOrder: 6,
    },
  ]);

  await db.insert(weddingSongs).values([
    {
      weddingId,
      title: "Kasoor",
      artist: "Prateek Kuhad",
      requestedBy: "Priya & Rohan",
      votes: 14,
    },
    {
      weddingId,
      title: "Din Shagna Da (Acoustic)",
      artist: "Jasleen Royal",
      requestedBy: "Ananya",
      votes: 11,
    },
    {
      weddingId,
      title: "Kesariya",
      artist: "Arijit Singh",
      requestedBy: "Rohan",
      votes: 9,
    },
    {
      weddingId,
      title: "Kala Chashma",
      artist: "Amar Arshi & Badshah",
      requestedBy: "Kabir",
      votes: 16,
    },
    {
      weddingId,
      title: "Ilahi",
      artist: "Arijit Singh",
      requestedBy: "Neha & Sid",
      votes: 8,
    },
  ]);
}

export async function seedDemoWedding(): Promise<{
  coupleId: string;
  weddingId: string;
  slug: string;
}> {
  const existingCouple = await db
    .select()
    .from(couples)
    .where(eq(couples.phone, DEMO_PHONE))
    .limit(1);

  let coupleId: string;
  if (existingCouple.length > 0) {
    const existingWedding = await db
      .select()
      .from(weddings)
      .where(eq(weddings.coupleId, existingCouple[0].id))
      .limit(1);
    if (existingWedding.length > 0 && existingWedding[0].slug === DEMO_SLUG) {
      return {
        coupleId: existingCouple[0].id,
        weddingId: existingWedding[0].id,
        slug: existingWedding[0].slug,
      };
    }
    if (existingWedding.length === 0) {
      coupleId = existingCouple[0].id;
    } else {
      // Demo phone already owns another (local seed) wedding — give the
      // public demo its own couple row so /w/<DEMO_SLUG> always exists.
      const fallbackPhone = "+919876543211";
      const [fallback] = await db
        .insert(couples)
        .values({ phone: fallbackPhone })
        .onConflictDoNothing()
        .returning();
      if (fallback) {
        coupleId = fallback.id;
      } else {
        const [row] = await db
          .select()
          .from(couples)
          .where(eq(couples.phone, fallbackPhone))
          .limit(1);
        coupleId = row.id;
      }
    }
  } else {
    const [insertedCouple] = await db
      .insert(couples)
      .values({ phone: DEMO_PHONE })
      .returning();
    coupleId = insertedCouple.id;
  }

  const [wedding] = await db
    .insert(weddings)
    .values({
      coupleId,
      slug: DEMO_SLUG,
      partner1Name: "Priya",
      partner2Name: "Rohan",
      weddingDate: "2027-02-14",
      story:
        "We’re starting our next chapter together in Bengaluru! Your blessings and presence at our wedding mean the world to us. If you’d like to share shagun, here are a few real dreams we’re saving toward.",
      coverImage: "/images/collage/couple-close.jpg",
      photos: JSON.stringify([
        "/images/collage/couple-close.jpg",
        "/images/collage/lakeside-kiss.jpg",
        "/images/collage/first-dance.jpg",
      ]),
      upiId: DEMO_UPI_ID,
      upiQrImage: null,
      showNames: false,
      showAmounts: false,
      allowAnonymous: false,
      isPaused: false,
      language: "en",
      hashtag: "PriyaAndRohan",
      venueName: "The Tamarind Tree, Bengaluru",
      venueAddress: "Avalahalli, Kanakapura Road, Bengaluru",
      spotifyUrl: "https://open.spotify.com",
      cardTemplateId: "shaadi-pheras",
    })
    .returning();

  const [honeymoonGoal, homeGoal, coffeeGoal, cookwareGoal, dinnerGoal] = await db
    .insert(goals)
    .values([
      {
        weddingId: wedding.id,
        title: "Honeymoon in Bali",
        description:
          "A quiet week in Ubud and Nusa Dua after all the wedding madness — morning coffee overlooking rice terraces and sunset walks by the sea.",
        image: "/images/goal-honeymoon.jpg",
        type: "contribution",
        targetAmount: 150000,
        allowOverfund: false,
        status: "open",
        sortOrder: 0,
      },
      {
        weddingId: wedding.id,
        title: "Help us furnish our first home",
        description:
          "We just picked up keys to a sunlit two-bedroom apartment. Any blessing helps us add a warm teak sofa, lamps, and bookshelves.",
        image: "/images/goal-home.jpg",
        type: "open",
        targetAmount: null,
        allowOverfund: true,
        status: "open",
        sortOrder: 1,
      },
      {
        weddingId: wedding.id,
        title: "Morning Espresso Machine",
        description:
          "For slow Sunday mornings and filter-coffee-meets-cappuccino experiments in our new kitchen. A single physical gift.",
        image: "/images/goal-coffee.jpg",
        type: "item",
        targetAmount: null,
        allowOverfund: false,
        status: "open",
        sortOrder: 2,
      },
      {
        weddingId: wedding.id,
        title: "Heirloom Cast-Iron & Brass Cookware Set",
        description:
          "Sturdy, timeless cookware for hosting family lunches and festival feasts for years to come.",
        image: "/images/goal-cookware.jpg",
        type: "item",
        targetAmount: null,
        allowOverfund: false,
        status: "open",
        sortOrder: 3,
      },
      {
        weddingId: wedding.id,
        title: "First Anniversary Candlelight Dinner",
        description:
          "A special tasting dinner one year from our wedding day to look back on everyone who celebrated with us.",
        image: "/images/goal-dining.jpg",
        type: "contribution",
        targetAmount: 15000,
        allowOverfund: false,
        status: "open",
        sortOrder: 4,
      },
    ])
    .returning();

  const daysAgo = (d: number) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);

  await db.insert(claims).values([
    {
      weddingId: wedding.id,
      goalId: honeymoonGoal.id,
      goalTitleSnapshot: honeymoonGoal.title,
      guestName: "Ananya & Vikram",
      amount: 25000,
      message: "Have the most magical week in Ubud! Send us sunset photos!",
      method: "upi",
      status: "received",
      createdAt: daysAgo(9),
      confirmedAt: daysAgo(8),
    },
    {
      weddingId: wedding.id,
      goalId: honeymoonGoal.id,
      goalTitleSnapshot: honeymoonGoal.title,
      guestName: "Suresh Mamaji",
      amount: 21000,
      message: "Lots of blessings to both of you beta. Enjoy your trip!",
      method: "upi",
      status: "received",
      createdAt: daysAgo(6),
      confirmedAt: daysAgo(5),
    },
    {
      weddingId: wedding.id,
      goalId: honeymoonGoal.id,
      goalTitleSnapshot: honeymoonGoal.title,
      guestName: "Kabir Malhotra",
      amount: 11000,
      message: "Bringing this in an envelope at the sangeet — can’t wait to dance!",
      method: "cash",
      status: "claimed",
      createdAt: daysAgo(9), // Showcases the "Needs review" badge (7d+).
    },
    {
      weddingId: wedding.id,
      goalId: honeymoonGoal.id,
      goalTitleSnapshot: honeymoonGoal.title,
      guestName: "Ritu Sharma",
      amount: 5100,
      message: "Sent via GPay, wishing you endless joy!",
      method: "upi",
      status: "claimed",
      createdAt: daysAgo(16), // Expired 14-day pledge hold: no longer locks the goal.
    },
    {
      weddingId: wedding.id,
      goalId: homeGoal.id,
      goalTitleSnapshot: homeGoal.title,
      guestName: "Neha & Siddharth",
      amount: 11000,
      message: "For your first cozy reading nook. Invite us over for chai soon!",
      method: "upi",
      status: "received",
      createdAt: daysAgo(4),
      confirmedAt: daysAgo(4),
    },
    {
      weddingId: wedding.id,
      goalId: cookwareGoal.id,
      goalTitleSnapshot: cookwareGoal.title,
      guestName: "Meera Mausi",
      amount: null,
      message: "I have picked up a lovely brass & cast-iron set for your kitchen.",
      method: "cash",
      status: "received",
      createdAt: daysAgo(10),
      confirmedAt: daysAgo(7),
    },
    {
      weddingId: wedding.id,
      goalId: dinnerGoal.id,
      goalTitleSnapshot: dinnerGoal.title,
      guestName: "Devika & Arjun",
      amount: 15000,
      message: "Your first anniversary dinner is on us! Celebrate big!",
      method: "upi",
      status: "received",
      createdAt: daysAgo(3),
      confirmedAt: daysAgo(2),
    },
  ]);

  await db.insert(receivedGifts).values([
    {
      weddingId: wedding.id,
      itemName: "Silver Puja Thali Set",
      givenBy: "Mausi & Mausaji",
      note: "Blessed at the roka ceremony",
    },
    {
      weddingId: wedding.id,
      itemName: "Mixer Grinder (750W)",
      givenBy: "Chachaji",
      note: "Already set up in our new kitchen",
    },
    {
      weddingId: wedding.id,
      itemName: "Handwoven Banarasi Bedsheet Set",
      givenBy: "Dadi",
      note: "Family heirloom gift",
    },
  ]);

  await seedPlannerItems(wedding.id);

  return { coupleId, weddingId: wedding.id, slug: wedding.slug };
}
