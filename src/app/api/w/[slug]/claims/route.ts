import { NextResponse } from "next/server";
import { and, count, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { claims, goals, weddings } from "@/db/schema";
import { buildUpiLink, computeGoalProgress } from "@/lib/format";
import { ensureDemoSeeded } from "@/lib/seed";

class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConflictError";
  }
}

class BadRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BadRequestError";
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await ensureDemoSeeded();
    const { slug } = await context.params;
    const body = await request.json().catch(() => ({}));

    const weddingRows = await db
      .select()
      .from(weddings)
      .where(eq(weddings.slug, slug))
      .limit(1);

    if (weddingRows.length === 0) {
      return NextResponse.json(
        { error: "Wedding page not found." },
        { status: 404 }
      );
    }

    const wedding = weddingRows[0];

    if (wedding.isPaused) {
      return NextResponse.json(
        { error: "The couple has paused gifting for now." },
        { status: 403 }
      );
    }

    // Basic rate limiting: max 15 claims per IP in 10 minutes for this wedding
    const forwardedFor = request.headers.get("x-forwarded-for");
    const guestIp =
      forwardedFor?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "local";

    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const [{ recentCount }] = await db
      .select({ recentCount: count() })
      .from(claims)
      .where(
        and(
          eq(claims.weddingId, wedding.id),
          eq(claims.guestIp, guestIp),
          gte(claims.createdAt, tenMinutesAgo)
        )
      );

    if (Number(recentCount) >= 15) {
      return NextResponse.json(
        { error: "Too many submissions in a short time. Please try again shortly." },
        { status: 429 }
      );
    }

    const goalId = String(body.goalId ?? "").trim();
    const rawName = String(body.guestName ?? "").trim();
    const method = body.method === "cash" ? "cash" : "upi";
    const rawMessage = String(body.message ?? "").trim();

    if (!goalId) {
      return NextResponse.json(
        { error: "Please select a goal." },
        { status: 400 }
      );
    }

    if (!rawName && !wedding.allowAnonymous) {
      return NextResponse.json(
        { error: "Please share your name so the couple knows who to thank." },
        { status: 400 }
      );
    }

    const guestName = rawName.slice(0, 80) || "A well-wisher";

    if (rawMessage.length > 300) {
      return NextResponse.json(
        { error: "Messages can be up to 300 characters." },
        { status: 400 }
      );
    }

    const message = rawMessage || null;

    // Atomic transaction with FOR UPDATE row lock on the goal to eliminate race conditions (PRD 12 & 26)
    const createdClaim = await db.transaction(async (tx) => {
      const lockedGoals = await tx.execute(
        sql`SELECT id, wedding_id, title, type, target_amount, allow_overfund, status
            FROM goals
            WHERE id = ${goalId}::uuid AND wedding_id = ${wedding.id}::uuid
            FOR UPDATE`
      );

      if (lockedGoals.rows.length === 0) {
        throw new BadRequestError("This goal is no longer available.");
      }

      const row = lockedGoals.rows[0] as {
        id: string;
        wedding_id: string;
        title: string;
        type: string;
        target_amount: number | null;
        allow_overfund: boolean;
        status: string;
      };

      if (row.status === "hidden" || row.status === "deleted") {
        throw new BadRequestError("This goal is no longer accepting gifts.");
      }

      const existingClaims = await tx
        .select({
          status: claims.status,
          amount: claims.amount,
        })
        .from(claims)
        .where(eq(claims.goalId, row.id));

      const progress = computeGoalProgress(
        {
          type: row.type,
          targetAmount: row.target_amount,
          allowOverfund: row.allow_overfund,
          status: row.status,
        },
        existingClaims
      );

      if (row.type === "item") {
        if (!progress.canClaim) {
          throw new ConflictError(
            "Someone just claimed this, would you like to pick another?"
          );
        }
      } else if (row.type === "contribution") {
        if (!progress.canClaim) {
          throw new ConflictError(
            "This goal has already been lovingly funded! Would you like to pick another?"
          );
        }
      } else if (row.status === "funded") {
        throw new ConflictError(
          "This goal has been closed by the couple. Would you like to pick another?"
        );
      }

      let validatedAmount: number | null = null;
      if (row.type === "contribution" || row.type === "open") {
        const parsed = Number(body.amount);
        if (
          !Number.isFinite(parsed) ||
          !Number.isInteger(parsed) ||
          parsed < 100 ||
          parsed > 1000000
        ) {
          throw new BadRequestError(
            "Please enter a whole rupee amount between ₹100 and ₹10,00,000."
          );
        }
        validatedAmount = parsed;
      } else if (body.amount !== undefined && body.amount !== null && body.amount !== "") {
        const parsed = Number(body.amount);
        if (Number.isFinite(parsed) && parsed >= 100 && parsed <= 1000000) {
          validatedAmount = Math.round(parsed);
        }
      }

      const [inserted] = await tx
        .insert(claims)
        .values({
          weddingId: wedding.id,
          goalId: row.id,
          goalTitleSnapshot: row.title,
          guestName,
          amount: validatedAmount,
          message,
          method,
          status: "claimed",
          guestIp,
        })
        .returning();

      return { claim: inserted, goalTitle: row.title, goalType: row.type };
    });

    const coupleName = `${wedding.partner1Name} & ${wedding.partner2Name}`;
    const upiLink = buildUpiLink({
      upiId: wedding.upiId,
      coupleName,
      amount: createdClaim.claim.amount,
      note: `Wedding gift from ${createdClaim.claim.guestName}`,
    });

    // Reveal UPI details ONLY after claim creation (PRD Rule 9 & Section 26)
    return NextResponse.json(
      {
        ok: true,
        claim: {
          id: createdClaim.claim.id,
          goalId: createdClaim.claim.goalId,
          goalTitle: createdClaim.goalTitle,
          goalType: createdClaim.goalType,
          guestName: createdClaim.claim.guestName,
          amount: createdClaim.claim.amount,
          method: createdClaim.claim.method,
          status: createdClaim.claim.status,
        },
        payment:
          method === "upi"
            ? {
                upiId: wedding.upiId,
                upiQrImage: wedding.upiQrImage,
                upiLink,
                coupleName,
              }
            : null,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ConflictError) {
      return NextResponse.json({ error: err.message, code: "CONFLICT" }, { status: 409 });
    }
    if (err instanceof BadRequestError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("POST /api/w/[slug]/claims error:", err);
    return NextResponse.json(
      { error: "Could not save your gift right now. Please try again." },
      { status: 500 }
    );
  }
}
