import crypto from "crypto";
import { and, count, desc, eq, gte, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { couples, otpCodes } from "@/db/schema";
import { hashOtp, safeEqualHex } from "@/lib/security";
import {
  assertOtpDeliveryConfigured,
  deliverOtp,
  type AuthChannel,
  type OtpDelivery,
} from "@/lib/otp";

/**
 * One-time-code lifecycle shared by phone and email login (Sprint 3):
 * same attempt cap, expiry, resend cooldown, hourly cap and
 * invalidation-on-reissue for both channels. Identity is the
 * normalized identifier: E.164 phone or lowercased email.
 */

export const RESEND_COOLDOWN_SECONDS = 30;
const MAX_REQUESTS_PER_HOUR = 5;
const MAX_OTP_ATTEMPTS = 5;
const CODE_TTL_MS = 10 * 60 * 1000;

export class AuthCodeError extends Error {
  status: number;
  extra: Record<string, unknown>;
  constructor(message: string, status: number, extra: Record<string, unknown> = {}) {
    super(message);
    this.name = "AuthCodeError";
    this.status = status;
    this.extra = extra;
  }
}

export async function requestAuthCode(
  channel: AuthChannel,
  identifier: string,
  requestUrl?: string
): Promise<{ delivery: OtpDelivery }> {
  // Fail closed before storing a code when no provider is wired.
  assertOtpDeliveryConfigured(channel);

  // Resend cooldown applies to the latest code whether or not it was
  // used/invalidated — otherwise exhausting attempts would reset it.
  const recent = await db
    .select()
    .from(otpCodes)
    .where(and(eq(otpCodes.identifier, identifier), eq(otpCodes.channel, channel)))
    .orderBy(desc(otpCodes.createdAt))
    .limit(1);

  if (recent.length > 0) {
    const elapsedSec = (Date.now() - recent[0].createdAt.getTime()) / 1000;
    if (elapsedSec < RESEND_COOLDOWN_SECONDS) {
      const remaining = Math.ceil(RESEND_COOLDOWN_SECONDS - elapsedSec);
      throw new AuthCodeError(
        `Please wait ${remaining} seconds before requesting another code.`,
        429,
        { cooldownRemaining: remaining }
      );
    }
  }

  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const [{ recentCount }] = await db
    .select({ recentCount: count() })
    .from(otpCodes)
    .where(
      and(
        eq(otpCodes.identifier, identifier),
        eq(otpCodes.channel, channel),
        gte(otpCodes.createdAt, hourAgo)
      )
    );
  if (Number(recentCount) >= MAX_REQUESTS_PER_HOUR) {
    throw new AuthCodeError(
      "Too many code requests. Please try again in an hour.",
      429
    );
  }

  const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
  const expiresAt = new Date(Date.now() + CODE_TTL_MS);

  // A new code kills every older one for this identity.
  await db.transaction(async (tx) => {
    await tx
      .update(otpCodes)
      .set({ used: true })
      .where(
        and(
          eq(otpCodes.identifier, identifier),
          eq(otpCodes.channel, channel),
          eq(otpCodes.used, false)
        )
      );
    await tx.insert(otpCodes).values({
      phone: channel === "phone" ? identifier : null,
      identifier,
      channel,
      code: hashOtp(identifier, code),
      expiresAt,
      used: false,
      attempts: 0,
    });
  });

  const delivery = await deliverOtp(channel, identifier, code, requestUrl);
  return { delivery };
}

/** Verify a code and return (creating if needed) the couple for that identity. */
export async function verifyAuthCode(
  channel: AuthChannel,
  identifier: string,
  otp: string
) {
  if (!/^\d{6}$/.test(otp)) {
    throw new AuthCodeError("Please enter the 6-digit code.", 400);
  }

  const now = new Date();
  const [live] = await db
    .select()
    .from(otpCodes)
    .where(
      and(
        eq(otpCodes.identifier, identifier),
        eq(otpCodes.channel, channel),
        eq(otpCodes.used, false),
        gt(otpCodes.expiresAt, now)
      )
    )
    .orderBy(desc(otpCodes.createdAt))
    .limit(1);

  if (!live) {
    throw new AuthCodeError(
      "That code is incorrect or has expired. Please request a new one.",
      400
    );
  }

  if (live.attempts >= MAX_OTP_ATTEMPTS) {
    await db.update(otpCodes).set({ used: true }).where(eq(otpCodes.id, live.id));
    throw new AuthCodeError("Too many wrong attempts. Please request a new code.", 429);
  }

  if (!safeEqualHex(live.code, hashOtp(identifier, otp))) {
    const [updated] = await db
      .update(otpCodes)
      .set({ attempts: sql`${otpCodes.attempts} + 1` })
      .where(eq(otpCodes.id, live.id))
      .returning({ attempts: otpCodes.attempts });
    const attempts = updated?.attempts ?? live.attempts + 1;
    if (attempts >= MAX_OTP_ATTEMPTS) {
      await db.update(otpCodes).set({ used: true }).where(eq(otpCodes.id, live.id));
      throw new AuthCodeError("Too many wrong attempts. Please request a new code.", 429);
    }
    throw new AuthCodeError(
      "That code is incorrect or has expired. Please try again.",
      400,
      { attemptsRemaining: MAX_OTP_ATTEMPTS - attempts }
    );
  }

  // Success: burn this code and any other outstanding ones.
  await db
    .update(otpCodes)
    .set({ used: true })
    .where(
      and(
        eq(otpCodes.identifier, identifier),
        eq(otpCodes.channel, channel),
        eq(otpCodes.used, false)
      )
    );

  // Find or create the couple for this identity. Phone and email are
  // separate identities until account-linking ships; a couple who
  // signs in both ways gets two accounts (documented, not hidden).
  const identityColumn = channel === "phone" ? couples.phone : couples.email;
  let rows = await db.select().from(couples).where(eq(identityColumn, identifier)).limit(1);
  if (rows.length === 0) {
    rows = await db
      .insert(couples)
      .values(
        channel === "phone" ? { phone: identifier } : { email: identifier }
      )
      .returning();
  }
  return rows[0];
}
