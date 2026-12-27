import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { goals, weddings } from "@/db/schema";
import { getSessionCouple } from "@/lib/auth";
import { currencyInfo, formatMoney } from "@/lib/money";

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

    const existingGoals = await db
      .select()
      .from(goals)
      .where(and(eq(goals.weddingId, id), ne(goals.status, "deleted")));

    if (existingGoals.length >= 8) {
      return NextResponse.json(
        { error: "You can have up to 8 active goals on your page." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const type = String(body.type ?? "contribution");
    const image = body.image ? String(body.image) : null;
    const allowOverfund = Boolean(body.allowOverfund);

    if (!title) {
      return NextResponse.json({ error: "Goal title is required." }, { status: 400 });
    }

    if (!["contribution", "item", "open"].includes(type)) {
      return NextResponse.json({ error: "Invalid goal type." }, { status: 400 });
    }

    let targetAmount: number | null = null;
    if (type === "contribution") {
      const parsed = Number(body.targetAmount);
      const limits = currencyInfo(weddingRows[0].currency);
      if (!Number.isFinite(parsed) || parsed < limits.goalMin || parsed > limits.goalMax) {
        return NextResponse.json(
          { error: `Please enter a target amount between ${formatMoney(limits.goalMin, weddingRows[0].currency)} and ${formatMoney(limits.goalMax, weddingRows[0].currency)}.` },
          { status: 400 }
        );
      }
      targetAmount = Math.round(parsed);
    }

    const nextOrder =
      existingGoals.length > 0
        ? Math.max(...existingGoals.map((g) => g.sortOrder)) + 1
        : 0;

    const [created] = await db
      .insert(goals)
      .values({
        weddingId: id,
        title: title.slice(0, 100),
        description: description.slice(0, 260),
        image,
        type,
        targetAmount,
        allowOverfund,
        status: "open",
        sortOrder: nextOrder,
      })
      .returning();

    return NextResponse.json({ ok: true, goal: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/weddings/[id]/goals error:", err);
    return NextResponse.json(
      { error: "Could not add goal." },
      { status: 500 }
    );
  }
}
