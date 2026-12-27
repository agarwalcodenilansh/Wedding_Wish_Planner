import { NextResponse } from "next/server";
import { and, count, desc, eq, gte } from "drizzle-orm";
import crypto from "crypto";
import { db } from "@/db";
import { otpCodes } from "@/db/schema";
import { normalizeIndianPhone } from "@/lib/format";
import { hashOtp } from "@/lib/security";
import {
  assertOtpDeliveryConfigured,
  deliverOtp,
  OtpNotConfiguredError,
} from "@/lib/otp";

const RESEND_COOLDOWN_SECONDS = 30;
const MAX_REQUESTS_PER_HOUR = 5;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const normalized = normalizeIndianPhone(String(body.phone ?? ""));

    if (!normalized) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian phone number." },
        { status: 400 }
      );
    }

    // Fail closed before storing a code when no provider is wired
    // (production today): a clear error, never a leaked OTP.
    assertOtpDeliveryConfigured();

    // Resend cooldown applies to the latest code whether or not it was
    // used/invalidated — otherwise exhausting attempts would reset it.
    const recent = await db
      .select()
      .from(otpCodes)
      .where(eq(otpCodes.phone, normalized))
      .orderBy(desc(otpCodes.createdAt))
      .limit(1);

    if (recent.length > 0) {
      const elapsedSec = (Date.now() - recent[0].createdAt.getTime()) / 1000;
      if (elapsedSec < RESEND_COOLDOWN_SECONDS) {
        const remaining = Math.ceil(RESEND_COOLDOWN_SECONDS - elapsedSec);
        return NextResponse.json(
          {
            error: `Please wait ${remaining} seconds before requesting another OTP.`,
            cooldownRemaining: remaining,
          },
          { status: 429 }
        );
      }
    }

    // Hourly cap per phone: bounds SMS-bombing and guess cycling.
    const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const [{ recentCount }] = await db
      .select({ recentCount: count() })
      .from(otpCodes)
      .where(
        and(eq(otpCodes.phone, normalized), gte(otpCodes.createdAt, hourAgo))
      );
    if (Number(recentCount) >= MAX_REQUESTS_PER_HOUR) {
      return NextResponse.json(
        {
          error:
            "Too many OTP requests for this number. Please try again in an hour.",
        },
        { status: 429 }
      );
    }

    const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    // A new code kills every older one: only the latest OTP can verify.
    await db.transaction(async (tx) => {
      await tx
        .update(otpCodes)
        .set({ used: true })
        .where(and(eq(otpCodes.phone, normalized), eq(otpCodes.used, false)));
      await tx.insert(otpCodes).values({
        phone: normalized,
        code: hashOtp(normalized, code),
        expiresAt,
        used: false,
        attempts: 0,
      });
    });

    const delivery = await deliverOtp(normalized, code);

    return NextResponse.json({
      ok: true,
      phone: normalized,
      cooldownSeconds: RESEND_COOLDOWN_SECONDS,
      // Present only in local development; never in production.
      ...(delivery.devOtp ? { devOtp: delivery.devOtp } : {}),
    });
  } catch (err) {
    if (err instanceof OtpNotConfiguredError) {
      console.error("POST /api/auth/otp: OTP delivery not configured");
      return NextResponse.json(
        {
          error:
            "OTP sending is not set up yet, so login is unavailable right now. Please try again later.",
          code: "OTP_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }
    console.error("POST /api/auth/otp error:", err);
    return NextResponse.json(
      { error: "Could not send OTP right now. Please try again." },
      { status: 500 }
    );
  }
}
