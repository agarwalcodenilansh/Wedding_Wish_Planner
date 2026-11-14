import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { weddingChecklist, weddings } from "@/db/schema";
import { getSessionCouple } from "@/lib/auth";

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
    const body = await request.json().catch(() => ({}));
    if (!body.title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const [item] = await db
      .insert(weddingChecklist)
      .values({
        weddingId: id,
        title: String(body.title).trim(),
        category: body.category ? String(body.category).trim() : "general",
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
    const body = await request.json().catch(() => ({}));
    const { itemId, completed, title } = body;

    if (!itemId) {
      return NextResponse.json({ error: "Item ID required" }, { status: 400 });
    }

    const updates: Partial<typeof weddingChecklist.$inferInsert> = {};
    if (typeof completed === "boolean") updates.completed = completed;
    if (typeof title === "string") updates.title = title.trim();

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
