import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { weddingChecklist } from "@/db/schema";
import { getOwnedWedding, getSessionCouple } from "@/lib/auth";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    if (!(await getOwnedWedding(id, couple.id))) {
      return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
    }
    const items = await db
      .select()
      .from(weddingChecklist)
      .where(eq(weddingChecklist.weddingId, id))
      .orderBy(asc(weddingChecklist.sortOrder), asc(weddingChecklist.createdAt));
    return NextResponse.json({ checklist: items });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch checklist" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    if (!(await getOwnedWedding(id, couple.id))) {
      return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
    }
    const body = await request.json().catch(() => ({}));
    if (!body.title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const [item] = await db
      .insert(weddingChecklist)
      .values({
        weddingId: id,
        title: String(body.title).trim().slice(0, 160),
        category: body.category ? String(body.category).trim().slice(0, 40) : "general",
        dueDate: body.dueDate ? String(body.dueDate).trim() : null,
        completed: false,
      })
      .returning();

    return NextResponse.json({ ok: true, item });
  } catch (err) {
    return NextResponse.json({ error: "Failed to add checklist item" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    if (!(await getOwnedWedding(id, couple.id))) {
      return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
    }
    const body = await request.json().catch(() => ({}));
    const { itemId, completed, title } = body;

    if (!itemId) {
      return NextResponse.json({ error: "Item ID required" }, { status: 400 });
    }

    const updates: Partial<typeof weddingChecklist.$inferInsert> = {};
    if (typeof completed === "boolean") updates.completed = completed;
    if (typeof title === "string" && title.trim()) {
      updates.title = title.trim().slice(0, 160);
    }
    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    }

    const [updated] = await db
      .update(weddingChecklist)
      .set(updates)
      .where(
        and(eq(weddingChecklist.id, itemId), eq(weddingChecklist.weddingId, id))
      )
      .returning();

    return NextResponse.json({ ok: true, item: updated });
  } catch (err) {
    return NextResponse.json({ error: "Failed to update item" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    if (!(await getOwnedWedding(id, couple.id))) {
      return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
    }
    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get("itemId");
    if (!itemId) {
      return NextResponse.json({ error: "Item ID required" }, { status: 400 });
    }

    await db
      .delete(weddingChecklist)
      .where(
        and(eq(weddingChecklist.id, itemId), eq(weddingChecklist.weddingId, id))
      );

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: "Failed to delete item" }, { status: 500 });
  }
}
