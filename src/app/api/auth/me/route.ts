import { NextResponse } from "next/server";
import { getCouplePrimaryWedding, getSessionCouple } from "@/lib/auth";
import { ensureDemoSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureDemoSeeded();
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ authenticated: false, couple: null, wedding: null });
    }

    const wedding = await getCouplePrimaryWedding(couple.id);

    return NextResponse.json({
      authenticated: true,
      couple: {
        id: couple.id,
        phone: couple.phone,
      },
      wedding: wedding
        ? {
            id: wedding.id,
            slug: wedding.slug,
            partner1Name: wedding.partner1Name,
            partner2Name: wedding.partner2Name,
          }
        : null,
    });
  } catch (err) {
    console.error("GET /api/auth/me error:", err);
    return NextResponse.json(
      { error: "Failed to check authentication." },
      { status: 500 }
    );
  }
}
