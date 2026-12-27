import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { goals, receivedGifts, weddings } from "@/db/schema";
import { getSessionCouple } from "@/lib/auth";
import {
  generateWeddingSlug,
  isPastCalendarDate,
  isValidCalendarDate,
  isValidUpiId,
} from "@/lib/format";
import { isCardTemplateId } from "@/lib/card-templates";
import {
  currencyInfo,
  formatMoney,
  isSupportedCurrency,
  isValidPaymentLink,
  normalizeCurrency,
} from "@/lib/money";
import { isValidTimezone, normalizeTimezone } from "@/lib/cultural";

interface IncomingGoal {
  title: string;
  description?: string;
  image?: string | null;
  type: "contribution" | "item" | "open";
  targetAmount?: number | null;
  allowOverfund?: boolean;
}

interface IncomingReceivedGift {
  itemName: string;
  givenBy: string;
  note?: string;
}

export async function POST(request: Request) {
  try {
    const couple = await getSessionCouple();
    if (!couple) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    // Check if couple already has a wedding page
    const existing = await db
      .select()
      .from(weddings)
      .where(eq(weddings.coupleId, couple.id))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        {
          error: "You already have a wedding page.",
          weddingId: existing[0].id,
          slug: existing[0].slug,
        },
        { status: 409 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const partner1Name = String(body.partner1Name ?? "").trim();
    const partner2Name = String(body.partner2Name ?? "").trim();
    const weddingDate = String(body.weddingDate ?? "").trim();
    const story = String(body.story ?? "").trim();
    const coverImage = body.coverImage ? String(body.coverImage) : null;
    const currency = normalizeCurrency(body.currency);
    const timezone = normalizeTimezone(body.timezone);
    const upiIdRaw = String(body.upiId ?? "").trim();
    const upiId = upiIdRaw || null;
    const upiQrImage = upiId && body.upiQrImage ? String(body.upiQrImage) : null;
    const paymentLinkRaw = String(body.paymentLink ?? "").trim();
    const paymentLink = paymentLinkRaw || null;
    const bankDetailsRaw = String(body.bankDetails ?? "").trim();
    const bankDetails = bankDetailsRaw ? bankDetailsRaw.slice(0, 1000) : null;
    const showNames = Boolean(body.showNames);
    const showAmounts = Boolean(body.showAmounts);
    const allowAnonymous = Boolean(body.allowAnonymous);
    const language = body.language === "hi" ? "hi" : "en";
    const cardTemplateId = isCardTemplateId(body.cardTemplateId)
      ? body.cardTemplateId
      : null;
    const incomingGoals: IncomingGoal[] = Array.isArray(body.goals) ? body.goals : [];
    const incomingReceived: IncomingReceivedGift[] = Array.isArray(body.receivedGifts)
      ? body.receivedGifts
      : [];

    if (!partner1Name || !partner2Name) {
      return NextResponse.json(
        { error: "Please enter both partners’ names." },
        { status: 400 }
      );
    }

    if (!isValidCalendarDate(weddingDate)) {
      return NextResponse.json(
        { error: "Please pick a real wedding date." },
        { status: 400 }
      );
    }
    if (isPastCalendarDate(weddingDate)) {
      return NextResponse.json(
        { error: "Your wedding date is in the past — please pick the upcoming date." },
        { status: 400 }
      );
    }

    if (!story || story.length > 300) {
      return NextResponse.json(
        { error: "Please write a short story (up to 300 characters)." },
        { status: 400 }
      );
    }

    if (body.currency !== undefined && !isSupportedCurrency(body.currency)) {
      return NextResponse.json({ error: "Please choose a supported currency." }, { status: 400 });
    }
    if (body.timezone !== undefined && !isValidTimezone(body.timezone)) {
      return NextResponse.json({ error: "Please choose a valid timezone." }, { status: 400 });
    }
    // UPI is one optional rail (India), not a requirement to publish.
    if (upiId && !isValidUpiId(upiId)) {
      return NextResponse.json(
        { error: "Please enter a valid UPI ID (for example, name@okhdfcbank), or leave it blank." },
        { status: 400 }
      );
    }
    if (paymentLink && !isValidPaymentLink(paymentLink)) {
      return NextResponse.json(
        { error: "Please paste a full payment link starting with https:// (for example your PayPal.me link), or leave it blank." },
        { status: 400 }
      );
    }

    if (incomingGoals.length < 1 || incomingGoals.length > 8) {
      return NextResponse.json(
        { error: "Please add between 1 and 8 goals." },
        { status: 400 }
      );
    }

    for (const g of incomingGoals) {
      if (!String(g.title ?? "").trim()) {
        return NextResponse.json(
          { error: "Every goal needs a title." },
          { status: 400 }
        );
      }
      if (!["contribution", "item", "open"].includes(g.type)) {
        return NextResponse.json(
          { error: "Invalid goal type." },
          { status: 400 }
        );
      }
      if (g.type === "contribution") {
        const amt = Number(g.targetAmount);
        const limits = currencyInfo(currency);
        if (!Number.isFinite(amt) || amt < limits.goalMin || amt > limits.goalMax) {
          return NextResponse.json(
            { error: `Contribution goal "${g.title}" needs a target amount between ${formatMoney(limits.goalMin, currency)} and ${formatMoney(limits.goalMax, currency)}.` },
            { status: 400 }
          );
        }
      }
    }

    // Generate unique slug
    let slug = generateWeddingSlug(partner1Name, partner2Name);
    for (let attempt = 0; attempt < 5; attempt++) {
      const clash = await db
        .select({ id: weddings.id })
        .from(weddings)
        .where(eq(weddings.slug, slug))
        .limit(1);
      if (clash.length === 0) break;
      slug = generateWeddingSlug(partner1Name, partner2Name);
    }

    const result = await db.transaction(async (tx) => {
      const [createdWedding] = await tx
        .insert(weddings)
        .values({
          coupleId: couple.id,
          slug,
          partner1Name: partner1Name.slice(0, 60),
          partner2Name: partner2Name.slice(0, 60),
          weddingDate,
          story: story.slice(0, 300),
          coverImage,
          currency,
          timezone,
          upiId,
          upiQrImage,
          paymentLink,
          bankDetails,
          showNames,
          showAmounts,
          allowAnonymous,
          isPaused: false,
          language,
          cardTemplateId,
        })
        .returning();

      const createdGoals = await tx
        .insert(goals)
        .values(
          incomingGoals.map((g, idx) => ({
            weddingId: createdWedding.id,
            title: String(g.title).trim().slice(0, 100),
            description: String(g.description ?? "").trim().slice(0, 260),
            image: g.image ? String(g.image) : null,
            type: g.type,
            targetAmount:
              g.type === "contribution" ? Math.round(Number(g.targetAmount)) : null,
            allowOverfund: Boolean(g.allowOverfund),
            status: "open",
            sortOrder: idx,
          }))
        )
        .returning();

      const validReceived = incomingReceived.filter(
        (r) => String(r.itemName ?? "").trim().length > 0
      );
      if (validReceived.length > 0) {
        await tx.insert(receivedGifts).values(
          validReceived.map((r) => ({
            weddingId: createdWedding.id,
            itemName: String(r.itemName).trim().slice(0, 100),
            givenBy: String(r.givenBy ?? "").trim().slice(0, 80) || "Family",
            note: String(r.note ?? "").trim().slice(0, 200) || null,
          }))
        );
      }

      return { wedding: createdWedding, goals: createdGoals };
    });

    return NextResponse.json(
      {
        ok: true,
        wedding: result.wedding,
        goals: result.goals,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/weddings error:", err);
    return NextResponse.json(
      { error: "Could not create your wedding page. Please try again." },
      { status: 500 }
    );
  }
}
