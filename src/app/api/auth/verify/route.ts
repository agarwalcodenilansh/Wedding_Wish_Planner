import { NextResponse } from "next/server";
import { and, desc, eq, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { couples, otpCodes } from "@/db/schema";
import { normalizeIndianPhone } from "@/lib/format";
import { createSession, getCouplePrimaryWedding } from "@/lib/auth";
import { hashOtp, safeEqualHex } from "@/lib/security";

/** Wrong guesses allowed against one code before it is invalidated. */
const MAX_OTP_ATTEMPTS = 5;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const normalized = normalizeIndianPhone(String(body.phone ?? ""));
    const otp = String(body.otp ?? "").trim();

    if (!normalized) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number." },
        { status: 400 }
      );
    }

    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: "Please enter the 6-digit OTP." },
        { status: 400 }
      );
    }

    const now = new Date();
    // Only the latest live code can verify: requesting a new OTP
    // invalidates older ones, and expiry is enforced here.
    const [live] = await db
      .select()
      .from(otpCodes)
      .where(
        and(
          eq(otpCodes.phone, normalized),
          eq(otpCodes.used, false),
          gt(otpCodes.expiresAt, now)
        )
      )
      .orderBy(desc(otpCodes.createdAt))
      .limit(1);

    if (!live) {
      return NextResponse.json(
        { error: "That OTP is incorrect or has expired. Please request a new one." },
        { status: 400 }
      );
    }

    if (live.attempts >= MAX_OTP_ATTEMPTS) {
      await db
        .update(otpCodes)
        .set({ used: true })
        .where(eq(otpCodes.id, live.id));
      return NextResponse.json(
        { error: "Too many wrong attempts. Please request a new OTP." },
        { status: 429 }
      );
    }

    if (!safeEqualHex(live.code, hashOtp(normalized, otp))) {
      // Count the guess atomically; the cap-th failure kills the code.
      const [updated] = await db
        .update(otpCodes)
        .set({ attempts: sql`${otpCodes.attempts} + 1` })
        .where(eq(otpCodes.id, live.id))
        .returning({ attempts: otpCodes.attempts });
      const attempts = updated?.attempts ?? live.attempts + 1;
      if (attempts >= MAX_OTP_ATTEMPTS) {
        await db
          .update(otpCodes)
          .set({ used: true })
          .where(eq(otpCodes.id, live.id));
        return NextResponse.json(
          { error: "Too many wrong attempts. Please request a new OTP." },
          { status: 429 }
        );
      }
      return NextResponse.json(
        {
          error: "That OTP is incorrect or has expired. Please try again.",
          attemptsRemaining: MAX_OTP_ATTEMPTS - attempts,
        },
        { status: 400 }
      );
    }

    // Success: burn this code and any other outstanding ones.
    await db
      .update(otpCodes)
      .set({ used: true })
      .where(and(eq(otpCodes.phone, normalized), eq(otpCodes.used, false)));

    let coupleRows = await db
      .select()
      .from(couples)
      .where(eq(couples.phone, normalized))
      .limit(1);

    if (coupleRows.length === 0) {
      coupleRows = await db
        .insert(couples)
        .values({ phone: normalized })
        .returning();
    }

    const couple = coupleRows[0];
    await createSession(couple.id);
    const wedding = await getCouplePrimaryWedding(couple.id);

    return NextResponse.json({
      ok: true,
      couple: {
        id: couple.id,
        phone: couple.phone,
      },
      hasWedding: Boolean(wedding),
      weddingId: wedding?.id ?? null,
      slug: wedding?.slug ?? null,
    });
  } catch (err) {
    console.error("POST /api/auth/verify error:", err);
    return NextResponse.json(
      { error: "Could not verify OTP. Please try again." },
      { status: 500 }
    );
  }
}
