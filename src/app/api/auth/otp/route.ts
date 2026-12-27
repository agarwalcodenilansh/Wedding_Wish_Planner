import { NextResponse } from "next/server";
import { resolveIdentity } from "@/lib/auth-identity";
import { requestAuthCode, AuthCodeError, RESEND_COOLDOWN_SECONDS } from "@/lib/auth-code";
import { OtpNotConfiguredError } from "@/lib/otp";

/**
 * POST { channel: "phone", phone, country } | { channel: "email", email }
 * Phone without a country code is only read in the explicitly picked
 * country. Production without a provider fails closed (503).
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const identity = resolveIdentity(body);
    if ("error" in identity) {
      return NextResponse.json({ error: identity.error }, { status: 400 });
    }

    const { delivery } = await requestAuthCode(
      identity.channel,
      identity.identifier,
      request.url
    );

    return NextResponse.json({
      ok: true,
      channel: identity.channel,
      ...(identity.channel === "phone"
        ? { phone: identity.identifier }
        : { email: identity.identifier }),
      cooldownSeconds: RESEND_COOLDOWN_SECONDS,
      // Present only in local development; never in production.
      ...(delivery.devOtp ? { devOtp: delivery.devOtp } : {}),
      ...(delivery.devMagicLink ? { devMagicLink: delivery.devMagicLink } : {}),
    });
  } catch (err) {
    if (err instanceof OtpNotConfiguredError) {
      console.error(`POST /api/auth/otp: ${err.channel} delivery not configured`);
      return NextResponse.json(
        {
          error:
            err.channel === "email"
              ? "Email login is not set up yet (EMAIL_PROVIDER is not configured), so we can't send a sign-in code right now. Please use phone login or try again later."
              : "OTP sending is not set up yet (OTP_PROVIDER is not configured), so phone login is unavailable right now. Please try email login or again later.",
          code: err.channel === "email" ? "EMAIL_NOT_CONFIGURED" : "OTP_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }
    if (err instanceof AuthCodeError) {
      return NextResponse.json(
        { error: err.message, ...err.extra },
        { status: err.status }
      );
    }
    console.error("POST /api/auth/otp error:", err);
    return NextResponse.json(
      { error: "Could not send the code right now. Please try again." },
      { status: 500 }
    );
  }
}
