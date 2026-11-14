import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { receivedGifts, weddings } from "@/db/schema";
import { getSessionCouple } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; giftId: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const { id, giftId } = await context.params;
    const weddingRows = await db
      .select()
      .from(weddings)
      .where(and(eq(weddings.id, id), eq(weddings.coupleId, couple.id)))
      .limit(1);

    if (weddingRows.length === 0) {
      return NextResponse.json({ error: "Wedding page not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const updates: Partial<typeof receivedGifts.$inferInsert> = {};

    if (typeof body.itemName === "string") {
      const val = body.itemName.trim();
      if (!val) {
        return NextResponse.json({ error: "Item name is required." }, { status: 400 });
      }
      updates.itemName = val.slice(0, 100);
    }

    if (typeof body.givenBy === "string") {
      const val = body.givenBy.trim();
      if (!val) {
        return NextResponse.json({ error: "Giver name is required." }, { status: 400 });
      }
      updates.givenBy = val.slice(0, 80);
    }

    if (body.note !== undefined) {
      const val = String(body.note ?? "").trim();
      updates.note = val ? val.slice(0, 200) : null;
    }

    const [updated] = await db
      .update(receivedGifts)
      .set(updates)
      .where(and(eq(receivedGifts.id, giftId), eq(receivedGifts.weddingId, id)))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Gift not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, gift: updated });
  } catch (err) {
    console.error("PATCH /api/weddings/[id]/received/[giftId] error:", err);
    return NextResponse.json({ error: "Could not update gift." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; giftId: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const { id, giftId } = await context.params;
    const weddingRows = await db
      .select()
      .from(weddings)
      .where(and(eq(weddings.id, id), eq(weddings.coupleId, couple.id)))
      .limit(1);

    if (weddingRows.length === 0) {
      return NextResponse.json({ error: "Wedding page not found." }, { status: 404 });
    }

    await db
      .delete(receivedGifts)
      .where(and(eq(receivedGifts.id, giftId), eq(receivedGifts.weddingId, id)));

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/weddings/[id]/received/[giftId] error:", err);
    return NextResponse.json({ error: "Could not remove gift." }, { status: 500 });
  }
}
