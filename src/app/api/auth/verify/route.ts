import { NextResponse } from "next/server";
import { resolveIdentity } from "@/lib/auth-identity";
import { verifyAuthCode, AuthCodeError } from "@/lib/auth-code";
import { createSession, getCouplePrimaryWedding } from "@/lib/auth";

/** POST { channel, phone+country | email, otp } -> session cookie. */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const identity = resolveIdentity(body);
    if ("error" in identity) {
      return NextResponse.json({ error: identity.error }, { status: 400 });
    }
    const otp = String(body.otp ?? body.code ?? "").trim();

    const couple = await verifyAuthCode(identity.channel, identity.identifier, otp);
    await createSession(couple.id);
    const wedding = await getCouplePrimaryWedding(couple.id);

    return NextResponse.json({
      ok: true,
      couple: { id: couple.id, phone: couple.phone, email: couple.email },
      hasWedding: Boolean(wedding),
      weddingId: wedding?.id ?? null,
      slug: wedding?.slug ?? null,
    });
  } catch (err) {
    if (err instanceof AuthCodeError) {
      return NextResponse.json(
        { error: err.message, ...err.extra },
        { status: err.status }
      );
    }
    console.error("POST /api/auth/verify error:", err);
    return NextResponse.json(
      { error: "Could not verify the code. Please try again." },
      { status: 500 }
    );
  }
}
