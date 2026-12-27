import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { claims, goals, weddings } from "@/db/schema";
import { getSessionCouple } from "@/lib/auth";
import { isClaimExpired, isNeedsReview } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(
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

    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get("status") ?? "all";
    const goalFilter = searchParams.get("goalId") ?? "all";
    const query = (searchParams.get("q") ?? "").trim().toLowerCase();

    const rows = await db
      .select()
      .from(claims)
      .where(eq(claims.weddingId, id))
      .orderBy(desc(claims.createdAt));

    const enriched = rows
      .map((c) => ({
        ...c,
        cancelTokenHash: undefined,
        needsReview: isNeedsReview(c),
        expired: isClaimExpired(c),
        effectiveStatus: isClaimExpired(c) ? "expired" : c.status,
      }))
      .filter((c) => {
        if (statusFilter === "needs_review" && !c.needsReview) return false;
        if (statusFilter === "expired" && !c.expired) return false;
        if (
          ["claimed", "received", "cancelled"].includes(statusFilter) &&
          c.effectiveStatus !== statusFilter
        ) {
          return false;
        }
        if (goalFilter !== "all" && c.goalId !== goalFilter) return false;
        if (
          query &&
          !c.guestName.toLowerCase().includes(query) &&
          !(c.message ?? "").toLowerCase().includes(query) &&
          !c.goalTitleSnapshot.toLowerCase().includes(query)
        ) {
          return false;
        }
        return true;
      });

    return NextResponse.json({ claims: enriched });
  } catch (err) {
    console.error("GET /api/weddings/[id]/claims error:", err);
    return NextResponse.json({ error: "Could not load claims." }, { status: 500 });
  }
}

// Manual claim entry by couple (PRD Section 24: "Guest pays without claiming -> couple can add the gift manually in the dashboard")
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
    const goalId = String(body.goalId ?? "").trim();
    const guestName = String(body.guestName ?? "").trim();
    const method = ["upi", "payment_link", "bank", "cash"].includes(body.method)
      ? body.method
      : "cash";
    const status = body.status === "claimed" ? "claimed" : "received";
    const message = String(body.message ?? "").trim() || null;

    if (!guestName) {
      return NextResponse.json({ error: "Guest name is required." }, { status: 400 });
    }

    const goalRows = await db
      .select()
      .from(goals)
      .where(and(eq(goals.id, goalId), eq(goals.weddingId, id)))
      .limit(1);

    if (goalRows.length === 0) {
      return NextResponse.json({ error: "Please choose a valid goal." }, { status: 400 });
    }

    const goal = goalRows[0];
    let amount: number | null = null;
    if (body.amount !== undefined && body.amount !== null && body.amount !== "") {
      const parsed = Number(body.amount);
      if (!Number.isFinite(parsed) || parsed < 1 || parsed > 10000000) {
        return NextResponse.json({ error: "Please enter a valid amount." }, { status: 400 });
      }
      amount = Math.round(parsed);
    } else if (goal.type !== "item") {
      return NextResponse.json(
        { error: "Please enter the gift amount for this goal." },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(claims)
      .values({
        weddingId: id,
        goalId: goal.id,
        goalTitleSnapshot: goal.title,
        guestName: guestName.slice(0, 80),
        amount,
        message: message ? message.slice(0, 300) : null,
        method,
        status,
        confirmedAt: status === "received" ? new Date() : null,
      })
      .returning();

    return NextResponse.json({ ok: true, claim: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/weddings/[id]/claims error:", err);
    return NextResponse.json({ error: "Could not record gift." }, { status: 500 });
  }
}
