import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { claims, weddings } from "@/db/schema";
import { getSessionCouple } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ claimId: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const { claimId } = await context.params;
    const rows = await db
      .select({
        claim: claims,
        wedding: weddings,
      })
      .from(claims)
      .innerJoin(weddings, eq(claims.weddingId, weddings.id))
      .where(and(eq(claims.id, claimId), eq(weddings.coupleId, couple.id)))
      .limit(1);

    if (rows.length === 0) {
      return NextResponse.json({ error: "Claim not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const updates: Partial<typeof claims.$inferInsert> = {};

    if (body.status && ["claimed", "received", "cancelled"].includes(body.status)) {
      updates.status = body.status;
      updates.confirmedAt = body.status === "received" ? new Date() : null;
      // Restoring an old/cancelled pledge restarts its 14-day hold,
      // otherwise it would be expired again instantly.
      if (body.status === "claimed" && rows[0].claim.status !== "claimed") {
        updates.createdAt = new Date();
      }
    }

    // Support editing the actual received amount (PRD Section 24: "Guest pays a different amount than claimed")
    if (body.amount !== undefined) {
      if (body.amount === null || body.amount === "") {
        updates.amount = null;
      } else {
        const parsed = Number(body.amount);
        if (!Number.isFinite(parsed) || parsed < 1 || parsed > 10000000) {
          return NextResponse.json(
            { error: "Amount must be a valid number." },
            { status: 400 }
          );
        }
        updates.amount = Math.round(parsed);
      }
    }

    const [updated] = await db
      .update(claims)
      .set(updates)
      .where(eq(claims.id, claimId))
      .returning();

    return NextResponse.json({
      ok: true,
      claim: { ...updated, cancelTokenHash: undefined },
    });
  } catch (err) {
    console.error("PATCH /api/claims/[claimId] error:", err);
    return NextResponse.json(
      { error: "Could not update claim." },
      { status: 500 }
    );
  }
}
