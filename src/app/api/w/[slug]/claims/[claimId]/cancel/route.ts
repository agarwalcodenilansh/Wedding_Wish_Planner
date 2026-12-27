import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { claims, weddings } from "@/db/schema";
import { isUuid } from "@/lib/auth";
import { hashClaimCancelToken, safeEqualHex } from "@/lib/security";

/**
 * Guest cancels their own unpaid pledge. The cancel token (handed out
 * once at claim creation, stored hashed) is the credential — claim ids
 * alone are not enough, since they can appear on the public page.
 * Cancelling frees the goal immediately instead of waiting for the
 * 14-day hold expiry. Already-cancelled is idempotent; a received
 * gift cannot be cancelled by the guest.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string; claimId: string }> }
) {
  try {
    const { slug, claimId } = await context.params;
    const body = await request.json().catch(() => ({}));
    const cancelToken = String(body.cancelToken ?? "").trim();

    if (!isUuid(claimId) || !cancelToken) {
      return NextResponse.json({ error: "Claim not found." }, { status: 404 });
    }

    const [wedding] = await db
      .select({ id: weddings.id })
      .from(weddings)
      .where(eq(weddings.slug, slug))
      .limit(1);
    if (!wedding) {
      return NextResponse.json({ error: "Claim not found." }, { status: 404 });
    }

    const [claim] = await db
      .select()
      .from(claims)
      .where(and(eq(claims.id, claimId), eq(claims.weddingId, wedding.id)))
      .limit(1);

    if (
      !claim ||
      !claim.cancelTokenHash ||
      !safeEqualHex(claim.cancelTokenHash, hashClaimCancelToken(cancelToken))
    ) {
      return NextResponse.json({ error: "Claim not found." }, { status: 404 });
    }

    if (claim.status === "received") {
      return NextResponse.json(
        {
          error:
            "The couple has already marked this gift as received, so it cannot be cancelled here.",
        },
        { status: 409 }
      );
    }

    if (claim.status !== "cancelled") {
      await db
        .update(claims)
        .set({ status: "cancelled" })
        .where(eq(claims.id, claim.id));
    }

    return NextResponse.json({ ok: true, status: "cancelled" });
  } catch (err) {
    console.error("POST claim cancel error:", err);
    return NextResponse.json(
      { error: "Could not cancel this pledge. Please try again." },
      { status: 500 }
    );
  }
}
