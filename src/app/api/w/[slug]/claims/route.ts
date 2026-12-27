import { NextResponse } from "next/server";
import { and, count, eq, gte, sql } from "drizzle-orm";
import crypto from "crypto";
import { db } from "@/db";
import { claims, goals, weddings } from "@/db/schema";
import {
  buildUpiLink,
  claimHoldExpiresAt,
  computeGoalProgress,
  isActiveClaim,
} from "@/lib/format";
import { ensureDemoSeeded } from "@/lib/seed";
import { isDemoSlug } from "@/lib/demo";
import { isUuid } from "@/lib/auth";
import { hashClaimCancelToken } from "@/lib/security";
import {
  availablePaymentMethods,
  currencyInfo,
  formatMoney,
  type PaymentMethod,
} from "@/lib/money";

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

    // The demo wedding is read-only: no claim, no payment details, ever.
    if (isDemoSlug(slug)) {
      return NextResponse.json(
        {
          error:
            "This is a demo wedding — gifting is disabled here and no payment can be made.",
          code: "DEMO_READ_ONLY",
        },
        { status: 403 }
      );
    }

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
    const requestedMethod = String(body.method ?? "cash") as PaymentMethod;
    const methods = availablePaymentMethods(wedding);
    if (!methods.includes(requestedMethod)) {
      return NextResponse.json(
        { error: "That payment method is not available for this wedding. Please choose one of the options shown." },
        { status: 400 }
      );
    }
    const method = requestedMethod;
    const rawMessage = String(body.message ?? "").trim();

    if (!goalId || !isUuid(goalId)) {
      return NextResponse.json(
        { error: "Please select a goal." },
        { status: 400 }
      );
    }

    const rawIdempotencyKey = String(body.idempotencyKey ?? "").trim();
    const idempotencyKey =
      rawIdempotencyKey.length >= 8 && rawIdempotencyKey.length <= 80
        ? rawIdempotencyKey
        : null;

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

      // Idempotent replay: a retried submit with the same key returns
      // the original claim instead of double-pledging.
      if (idempotencyKey) {
        const [replay] = await tx
          .select()
          .from(claims)
          .where(
            and(
              eq(claims.weddingId, wedding.id),
              eq(claims.idempotencyKey, idempotencyKey)
            )
          )
          .limit(1);
        if (replay) {
          return {
            claim: replay,
            goalTitle: row.title,
            goalType: row.type,
            cancelToken: null as string | null,
            replayed: true,
          };
        }
      }

      const existingClaims = await tx
        .select({
          status: claims.status,
          amount: claims.amount,
          guestName: claims.guestName,
          guestIp: claims.guestIp,
          createdAt: claims.createdAt,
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

      const limits = currencyInfo(wedding.currency);
      let validatedAmount: number | null = null;
      if (row.type === "contribution" || row.type === "open") {
        const parsed = Number(body.amount);
        if (
          !Number.isFinite(parsed) ||
          !Number.isInteger(parsed) ||
          parsed < limits.claimMin ||
          parsed > limits.claimMax
        ) {
          throw new BadRequestError(
            `Please enter a whole amount between ${formatMoney(limits.claimMin, wedding.currency)} and ${formatMoney(limits.claimMax, wedding.currency)}.`
          );
        }
        validatedAmount = parsed;
      } else if (body.amount !== undefined && body.amount !== null && body.amount !== "") {
        const parsed = Number(body.amount);
        if (Number.isFinite(parsed) && parsed >= limits.claimMin && parsed <= limits.claimMax) {
          validatedAmount = Math.round(parsed);
        }
      }

      // Duplicate guard: same guest, same goal, same amount, still
      // active, from the same connection in the last 10 minutes is a
      // double-submit, not a second gift.
      const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
      const duplicate = existingClaims.some(
        (c) =>
          isActiveClaim(c) &&
          c.guestIp === guestIp &&
          c.guestName.trim().toLowerCase() === guestName.toLowerCase() &&
          (c.amount ?? null) === validatedAmount &&
          c.createdAt.getTime() >= tenMinutesAgo
      );
      if (duplicate) {
        throw new ConflictError(
          "This looks like the same gift submitted twice — your earlier pledge is already saved."
        );
      }

      const cancelToken = crypto.randomBytes(24).toString("base64url");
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
          cancelTokenHash: hashClaimCancelToken(cancelToken),
          idempotencyKey,
        })
        .returning();

      return {
        claim: inserted,
        goalTitle: row.title,
        goalType: row.type,
        cancelToken: cancelToken as string | null,
        replayed: false,
      };
    });

    const coupleName = `${wedding.partner1Name} & ${wedding.partner2Name}`;
    const upiLink = wedding.upiId
      ? buildUpiLink({
          upiId: wedding.upiId,
          coupleName,
          amount: createdClaim.claim.amount,
          note: `Wedding gift from ${createdClaim.claim.guestName}`,
        })
      : null;

    // Reveal UPI details ONLY after claim creation (PRD Rule 9 & Section 26)
    return NextResponse.json(
      {
        ok: true,
        replayed: createdClaim.replayed,
        // Lets this guest cancel their own unpaid pledge. Null on an
        // idempotent replay (the original response carried it).
        cancelToken: createdClaim.cancelToken,
        claim: {
          id: createdClaim.claim.id,
          goalId: createdClaim.claim.goalId,
          goalTitle: createdClaim.goalTitle,
          goalType: createdClaim.goalType,
          guestName: createdClaim.claim.guestName,
          amount: createdClaim.claim.amount,
          method: createdClaim.claim.method,
          status: createdClaim.claim.status,
          holdExpiresAt: claimHoldExpiresAt(createdClaim.claim).toISOString(),
        },
        currency: wedding.currency,
        // Reveal payment details ONLY after claim creation, and only
        // for the method the guest chose.
        payment:
          method === "cash"
            ? null
            : {
                method,
                upiId: method === "upi" ? wedding.upiId : null,
                upiQrImage: method === "upi" ? wedding.upiQrImage : null,
                upiLink: method === "upi" ? upiLink : null,
                paymentLink: method === "payment_link" ? wedding.paymentLink : null,
                bankDetails: method === "bank" ? wedding.bankDetails : null,
                coupleName,
              },
      },
      { status: createdClaim.replayed ? 200 : 201 }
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
