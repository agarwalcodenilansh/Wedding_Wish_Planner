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

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string | null | undefined): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

/**
 * The wedding with this id IF it belongs to the signed-in couple,
 * else null. Every /api/weddings/[id]/... route must gate on this
 * (auth alone is not ownership — that was the checklist/songs IDOR).
 * A malformed id is "not found", not a 500 from the uuid cast.
 */
export async function getOwnedWedding(id: string, coupleId: string) {
  if (!isUuid(id)) return null;
  const rows = await db
    .select()
    .from(weddings)
    .where(and(eq(weddings.id, id), eq(weddings.coupleId, coupleId)))
    .limit(1);
  return rows[0] ?? null;
}
