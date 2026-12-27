import { NextResponse } from "next/server";
import { and, desc, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { couples, otpCodes } from "@/db/schema";
import { normalizeIndianPhone } from "@/lib/format";
import { createSession, getCouplePrimaryWedding } from "@/lib/auth";
import { ensureDemoSeeded } from "@/lib/seed";
import { hashOtp } from "@/lib/security";

export async function POST(request: Request) {
  try {
    await ensureDemoSeeded();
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
    const matching = await db
      .select()
      .from(otpCodes)
      .where(
        and(
          eq(otpCodes.phone, normalized),
          eq(otpCodes.code, hashOtp(normalized, otp)),
          eq(otpCodes.used, false),
          gt(otpCodes.expiresAt, now)
        )
      )
      .orderBy(desc(otpCodes.createdAt))
      .limit(1);

    if (matching.length === 0) {
      return NextResponse.json(
        { error: "That OTP is incorrect or has expired. Please try again." },
        { status: 400 }
      );
    }

    await db
      .update(otpCodes)
      .set({ used: true })
      .where(eq(otpCodes.id, matching[0].id));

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
