import crypto from "crypto";
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { couples, sessions, weddings } from "@/db/schema";
import { hashSessionToken } from "@/lib/security";

export const SESSION_COOKIE_NAME = "wg_session";
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export async function createSession(coupleId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await db.insert(sessions).values({
    coupleId,
    token: hashSessionToken(token),
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return token;
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.token, hashSessionToken(token)));
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionCouple() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const now = new Date();
  const rows = await db
    .select({
      couple: couples,
      session: sessions,
    })
    .from(sessions)
    .innerJoin(couples, eq(sessions.coupleId, couples.id))
    .where(and(eq(sessions.token, hashSessionToken(token)), gt(sessions.expiresAt, now)))
    .limit(1);

  if (rows.length === 0) return null;
  return rows[0].couple;
}

export async function getCouplePrimaryWedding(coupleId: string) {
  const rows = await db
    .select()
    .from(weddings)
    .where(eq(weddings.coupleId, coupleId))
    .limit(1);
  return rows[0] ?? null;
}
