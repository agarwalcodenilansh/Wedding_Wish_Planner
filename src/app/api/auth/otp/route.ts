import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import crypto from "crypto";
import { db } from "@/db";
import { otpCodes } from "@/db/schema";
import { normalizeIndianPhone } from "@/lib/format";
import { ensureDemoSeeded } from "@/lib/seed";
import { hashOtp } from "@/lib/security";
import { deliverOtp } from "@/lib/otp";

export async function POST(request: Request) {
  try {
    await ensureDemoSeeded();
    const body = await request.json().catch(() => ({}));
    const normalized = normalizeIndianPhone(String(body.phone ?? ""));

    if (!normalized) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian phone number." },
        { status: 400 }
      );
    }

    // Enforce 30-second resend cooldown
    const recent = await db
      .select()
      .from(otpCodes)
      .where(eq(otpCodes.phone, normalized))
      .orderBy(desc(otpCodes.createdAt))
      .limit(1);

    if (recent.length > 0 && !recent[0].used) {
      const elapsedSec = (Date.now() - recent[0].createdAt.getTime()) / 1000;
      if (elapsedSec < 28) {
        const remaining = Math.ceil(30 - elapsedSec);
        return NextResponse.json(
          {
            error: `Please wait ${remaining} seconds before requesting another OTP.`,
            cooldownRemaining: remaining,
          },
          { status: 429 }
        );
      }
    }

    const code = String(crypto.randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    await db.insert(otpCodes).values({
      phone: normalized,
      code: hashOtp(normalized, code),
      expiresAt,
      used: false,
    });

    const delivery = await deliverOtp(normalized, code);

    return NextResponse.json({
      ok: true,
      phone: normalized,
      cooldownSeconds: 30,
      // Present only in local development; never in production.
      ...(delivery.devOtp ? { devOtp: delivery.devOtp } : {}),
    });
  } catch (err) {
    console.error("POST /api/auth/otp error:", err);
    return NextResponse.json(
      { error: "Could not send OTP right now. Please try again." },
      { status: 500 }
    );
  }
}
