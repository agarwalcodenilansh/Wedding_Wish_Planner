import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { receivedGifts, weddings } from "@/db/schema";
import { getSessionCouple } from "@/lib/auth";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const { id } = await context.params;
    const weddingRows = await db
      .select()
      .from(weddings)
      .where(and(eq(weddings.id, id), eq(weddings.coupleId, couple.id)))
      .limit(1);

    if (weddingRows.length === 0) {
      return NextResponse.json({ error: "Wedding page not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const itemName = String(body.itemName ?? "").trim();
    const givenBy = String(body.givenBy ?? "").trim();
    const note = String(body.note ?? "").trim();

    if (!itemName) {
      return NextResponse.json(
        { error: "Please enter the gift item name." },
        { status: 400 }
      );
    }

    if (!givenBy) {
      return NextResponse.json(
        { error: "Please enter who gave this gift." },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(receivedGifts)
      .values({
        weddingId: id,
        itemName: itemName.slice(0, 100),
        givenBy: givenBy.slice(0, 80),
        note: note ? note.slice(0, 200) : null,
      })
      .returning();

    return NextResponse.json({ ok: true, gift: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/weddings/[id]/received error:", err);
    return NextResponse.json(
      { error: "Could not add gift." },
      { status: 500 }
    );
  }
}
