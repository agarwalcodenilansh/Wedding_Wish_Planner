import { NextResponse } from "next/server";
import { and, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { claims, goals, weddings } from "@/db/schema";
import { getSessionCouple } from "@/lib/auth";
import { currencyInfo, formatMoney } from "@/lib/money";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; goalId: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const { id, goalId } = await context.params;
    const weddingRows = await db
      .select()
      .from(weddings)
      .where(and(eq(weddings.id, id), eq(weddings.coupleId, couple.id)))
      .limit(1);

    if (weddingRows.length === 0) {
      return NextResponse.json({ error: "Wedding page not found." }, { status: 404 });
    }

    const existingGoalRows = await db
      .select()
      .from(goals)
      .where(and(eq(goals.id, goalId), eq(goals.weddingId, id)))
      .limit(1);

    if (existingGoalRows.length === 0) {
      return NextResponse.json({ error: "Goal not found." }, { status: 404 });
    }

    const currentGoal = existingGoalRows[0];
    const body = await request.json().catch(() => ({}));
    const updates: Partial<typeof goals.$inferInsert> = {};

    if (typeof body.title === "string") {
      const val = body.title.trim();
      if (!val) {
        return NextResponse.json({ error: "Goal title cannot be empty." }, { status: 400 });
      }
      updates.title = val.slice(0, 100);
    }

    if (typeof body.description === "string") {
      updates.description = body.description.trim().slice(0, 260);
    }

    if (body.image !== undefined) {
      updates.image = body.image ? String(body.image) : null;
    }

    const effectiveType =
      body.type && ["contribution", "item", "open"].includes(body.type)
        ? body.type
        : currentGoal.type;

    if (body.type && ["contribution", "item", "open"].includes(body.type)) {
      updates.type = body.type;
    }

    if (effectiveType === "contribution") {
      if (body.targetAmount !== undefined) {
        const parsed = Number(body.targetAmount);
        const limits = currencyInfo(weddingRows[0].currency);
        if (!Number.isFinite(parsed) || parsed < limits.goalMin || parsed > limits.goalMax) {
          return NextResponse.json(
            { error: `Target amount must be between ${formatMoney(limits.goalMin, weddingRows[0].currency)} and ${formatMoney(limits.goalMax, weddingRows[0].currency)}.` },
            { status: 400 }
          );
        }
        updates.targetAmount = Math.round(parsed);
      }
    } else if (body.type && body.type !== "contribution") {
      updates.targetAmount = null;
    }

    if (typeof body.allowOverfund === "boolean") {
      updates.allowOverfund = body.allowOverfund;
    }

    if (body.status && ["open", "funded", "hidden"].includes(body.status)) {
      updates.status = body.status;
    }

    if (typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder)) {
      updates.sortOrder = Math.round(body.sortOrder);
    }

    const [updated] = await db
      .update(goals)
      .set(updates)
      .where(and(eq(goals.id, goalId), eq(goals.weddingId, id)))
      .returning();

    return NextResponse.json({ ok: true, goal: updated });
  } catch (err) {
    console.error("PATCH /api/weddings/[id]/goals/[goalId] error:", err);
    return NextResponse.json({ error: "Could not update goal." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; goalId: string }> }
) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const { id, goalId } = await context.params;
    const weddingRows = await db
      .select()
      .from(weddings)
      .where(and(eq(weddings.id, id), eq(weddings.coupleId, couple.id)))
      .limit(1);

    if (weddingRows.length === 0) {
      return NextResponse.json({ error: "Wedding page not found." }, { status: 404 });
    }

    // Check if goal has claims — per PRD Rule 10, keep claims in dashboard history
    const [{ claimCount }] = await db
      .select({ claimCount: count() })
      .from(claims)
      .where(eq(claims.goalId, goalId));

    if (Number(claimCount) > 0) {
      await db
        .update(goals)
        .set({ status: "deleted" })
        .where(and(eq(goals.id, goalId), eq(goals.weddingId, id)));
      return NextResponse.json({
        ok: true,
        softDeleted: true,
        preservedClaims: Number(claimCount),
      });
    }

    await db
      .delete(goals)
      .where(and(eq(goals.id, goalId), eq(goals.weddingId, id)));

    return NextResponse.json({ ok: true, softDeleted: false });
  } catch (err) {
    console.error("DELETE /api/weddings/[id]/goals/[goalId] error:", err);
    return NextResponse.json({ error: "Could not delete goal." }, { status: 500 });
  }
}
