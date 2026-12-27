import { NextResponse } from "next/server";
import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  claims,
  goals,
  receivedGifts,
  weddingChecklist,
  weddingEvents,
  weddingSongs,
  weddings,
} from "@/db/schema";
import { getSessionCouple } from "@/lib/auth";
import { isCardTemplateId } from "@/lib/card-templates";
import { isSupportedCurrency, isValidPaymentLink } from "@/lib/money";
import { isValidTimezone } from "@/lib/cultural";
import {
  computeGoalProgress,
  isActiveClaim,
  isClaimExpired,
  isNeedsReview,
  isPastCalendarDate,
  isValidCalendarDate,
  isValidUpiId,
  parseWeddingPhotos,
  sortWeddingEvents,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const { id } = await context.params;
    const weddingRows = await db
      .select()
      .from(weddings)
      .where(and(eq(weddings.id, id), eq(weddings.coupleId, couple.id)))
      .limit(1);

    if (weddingRows.length === 0) {
      return NextResponse.json({ error: "Wedding page not found." }, { status: 404 });
    }

    const wedding = weddingRows[0];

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
          ...goal,
          receivedAmount: progress.receivedAmount,
          pledgedAmount: progress.pledgedAmount,
          totalCommitted: progress.totalCommitted,
          activeClaimCount: progress.activeClaimCount,
          displayStatus: progress.displayStatus,
          totalClaimsCount: goalClaims.length,
        };
      });

    const enrichedClaims = allClaims.map((c) => ({
      ...c,
      // Never leak the guest's cancel credential, even hashed.
      cancelTokenHash: undefined,
      needsReview: isNeedsReview(c),
      expired: isClaimExpired(c),
      effectiveStatus: isClaimExpired(c) ? "expired" : c.status,
    }));

    // Summary must reconcile with the goal cards: claims on deleted
    // goals stay in history but leave the totals, and expired pledges
    // no longer count as pledged.
    const deletedGoalIds = new Set(
      allGoals.filter((g) => g.status === "deleted").map((g) => g.id)
    );
    const summaryClaims = allClaims.filter(
      (c) => !c.goalId || !deletedGoalIds.has(c.goalId)
    );

    const totalReceived = summaryClaims
      .filter((c) => c.status === "received")
      .reduce((sum, c) => sum + (c.amount ?? 0), 0);

    const totalPledged = summaryClaims
      .filter((c) => c.status === "claimed" && isActiveClaim(c))
      .reduce((sum, c) => sum + (c.amount ?? 0), 0);

    const activeClaimsCount = summaryClaims.filter((c) =>
      isActiveClaim(c)
    ).length;

    const needsReviewCount = enrichedClaims.filter((c) => c.needsReview).length;

    return NextResponse.json({
      wedding,
      couple: { id: couple.id, phone: couple.phone, email: couple.email },
      goals: activeGoals,
      claims: enrichedClaims,
      receivedGifts: allReceived,
      events: sortWeddingEvents(allEvents, wedding.weddingDate),
      checklist: allChecklist,
      songs: allSongs,
      summary: {
        totalReceived,
        totalPledged,
        activeClaimsCount,
        totalClaimsCount: allClaims.length,
        needsReviewCount,
      },
    });
  } catch (err) {
    console.error("GET /api/weddings/[id] error:", err);
    return NextResponse.json(
      { error: "Unable to load your dashboard." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await db
      .select()
      .from(weddings)
      .where(and(eq(weddings.id, id), eq(weddings.coupleId, couple.id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: "Wedding page not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const updates: Partial<typeof weddings.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (typeof body.partner1Name === "string") {
      const val = body.partner1Name.trim();
      if (!val) {
        return NextResponse.json({ error: "Partner 1 name is required." }, { status: 400 });
      }
      updates.partner1Name = val.slice(0, 60);
    }

    if (typeof body.partner2Name === "string") {
      const val = body.partner2Name.trim();
      if (!val) {
        return NextResponse.json({ error: "Partner 2 name is required." }, { status: 400 });
      }
      updates.partner2Name = val.slice(0, 60);
    }

    if (typeof body.weddingDate === "string" && body.weddingDate.trim()) {
      const val = body.weddingDate.trim();
      if (!isValidCalendarDate(val)) {
        return NextResponse.json(
          { error: "Please pick a real wedding date." },
          { status: 400 }
        );
      }
      // Changing to a past date is a mistake; keeping an already-past
      // date (wedding done, editing other settings) is fine.
      if (val !== existing[0].weddingDate && isPastCalendarDate(val)) {
        return NextResponse.json(
          { error: "Your wedding date is in the past — please pick the upcoming date." },
          { status: 400 }
        );
      }
      updates.weddingDate = val;
    }

    if (typeof body.story === "string") {
      const val = body.story.trim();
      if (!val || val.length > 300) {
        return NextResponse.json(
          { error: "Story must be between 1 and 300 characters." },
          { status: 400 }
        );
      }
      updates.story = val;
    }

    if (body.coverImage !== undefined) {
      updates.coverImage = body.coverImage ? String(body.coverImage) : null;
      // Keep the photo gallery in sync when the cover is changed elsewhere (e.g. Settings).
      if (body.photos === undefined && updates.coverImage) {
        const currentPhotos = parseWeddingPhotos(existing[0].photos);
        if (currentPhotos.length > 0) {
          updates.photos = JSON.stringify([
            updates.coverImage,
            ...currentPhotos.filter((photo) => photo !== updates.coverImage),
          ]);
        }
      }
    }

    if (body.photos !== undefined) {
      if (body.photos === null) {
        updates.photos = null;
      } else if (Array.isArray(body.photos)) {
        const list = parseWeddingPhotos(body.photos);
        const tooLarge = list.find((photo) => photo.length > 3_000_000);
        if (tooLarge) {
          return NextResponse.json(
            {
              error:
                "One of these photographs is too large. Please choose a smaller image.",
            },
            { status: 400 }
          );
        }
        updates.photos = list.length ? JSON.stringify(list) : null;
        if (list.length > 0 && body.coverImage === undefined) {
          updates.coverImage = list[0];
        }
      } else {
        return NextResponse.json(
          { error: "Photos must be a list of images." },
          { status: 400 }
        );
      }
    }

    if (body.currency !== undefined) {
      if (!isSupportedCurrency(body.currency)) {
        return NextResponse.json({ error: "Please choose a supported currency." }, { status: 400 });
      }
      updates.currency = String(body.currency).toUpperCase();
    }

    if (body.timezone !== undefined) {
      if (!isValidTimezone(body.timezone)) {
        return NextResponse.json({ error: "Please choose a valid timezone." }, { status: 400 });
      }
      updates.timezone = String(body.timezone).trim();
    }

    if (typeof body.upiId === "string" || body.upiId === null) {
      const val = typeof body.upiId === "string" ? body.upiId.trim() : "";
      if (val && !isValidUpiId(val)) {
        return NextResponse.json(
          { error: "Please enter a valid UPI ID (e.g., name@okhdfcbank), or leave it blank." },
          { status: 400 }
        );
      }
      updates.upiId = val || null;
      // A changed/removed UPI ID invalidates any uploaded QR: a stale
      // QR would send guests' money to the old account.
      if (updates.upiId !== existing[0].upiId && body.upiQrImage === undefined) {
        updates.upiQrImage = null;
      }
    }

    if (body.paymentLink !== undefined) {
      const val = body.paymentLink ? String(body.paymentLink).trim() : "";
      if (val && !isValidPaymentLink(val)) {
        return NextResponse.json(
          { error: "Please paste a full payment link starting with https:// (for example your PayPal.me link), or leave it blank." },
          { status: 400 }
        );
      }
      updates.paymentLink = val || null;
    }

    if (body.bankDetails !== undefined) {
      const val = body.bankDetails ? String(body.bankDetails).trim() : "";
      updates.bankDetails = val ? val.slice(0, 1000) : null;
    }

    if (body.upiQrImage !== undefined) {
      updates.upiQrImage = body.upiQrImage ? String(body.upiQrImage) : null;
    }

    if (typeof body.showNames === "boolean") {
      updates.showNames = body.showNames;
    }

    if (typeof body.showAmounts === "boolean") {
      updates.showAmounts = body.showAmounts;
    }

    if (typeof body.allowAnonymous === "boolean") {
      updates.allowAnonymous = body.allowAnonymous;
    }

    if (typeof body.isPaused === "boolean") {
      updates.isPaused = body.isPaused;
    }

    if (body.language === "en" || body.language === "hi") {
      updates.language = body.language;
    }

    if (body.hashtag !== undefined) {
      updates.hashtag = body.hashtag ? String(body.hashtag).replace(/^#/, "").trim() : null;
    }

    if (body.venueName !== undefined) {
      updates.venueName = body.venueName ? String(body.venueName).trim() : null;
    }

    if (body.venueAddress !== undefined) {
      updates.venueAddress = body.venueAddress ? String(body.venueAddress).trim() : null;
    }

    if (body.spotifyUrl !== undefined) {
      updates.spotifyUrl = body.spotifyUrl ? String(body.spotifyUrl).trim() : null;
    }

    if (body.driveUrl !== undefined) {
      const raw = body.driveUrl ? String(body.driveUrl).trim() : "";
      if (raw && !/^https?:\/\//i.test(raw)) {
        return NextResponse.json(
          { error: "Please paste a full Google Drive link starting with https://" },
          { status: 400 }
        );
      }
      updates.driveUrl = raw ? raw.slice(0, 500) : null;
    }

    if (typeof body.showPlaylist === "boolean") {
      updates.showPlaylist = body.showPlaylist;
    }

    if (body.cardTemplateId !== undefined) {
      if (!isCardTemplateId(body.cardTemplateId)) {
        return NextResponse.json(
          { error: "Please choose a valid invitation card design." },
          { status: 400 }
        );
      }
      updates.cardTemplateId = body.cardTemplateId;
    }

    const [updated] = await db
      .update(weddings)
      .set(updates)
      .where(and(eq(weddings.id, id), eq(weddings.coupleId, couple.id)))
      .returning();

    return NextResponse.json({ ok: true, wedding: updated });
  } catch (err) {
    console.error("PATCH /api/weddings/[id] error:", err);
    return NextResponse.json(
      { error: "Could not save your settings." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const { id } = await context.params;
    const deleted = await db
      .delete(weddings)
      .where(and(eq(weddings.id, id), eq(weddings.coupleId, couple.id)))
      .returning({ id: weddings.id });

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Wedding page not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, deletedId: id });
  } catch (err) {
    console.error("DELETE /api/weddings/[id] error:", err);
    return NextResponse.json(
      { error: "Could not delete wedding page." },
      { status: 500 }
    );
  }
}
