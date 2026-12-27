import type { Goal, Claim } from "@/db/schema";

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatWeddingDate(dateStr: string, lang: "en" | "hi" = "en"): string {
  if (!dateStr) return "";
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/** "2027-02-11" -> "11/02/2027" (Indian DD/MM/YYYY). Passes through anything else. */
export function formatIndianDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts;
  if (!/^\d{4}$/.test(y) || !/^\d{1,2}$/.test(m) || !/^\d{1,2}$/.test(d)) {
    return dateStr;
  }
  return `${d.padStart(2, "0")}/${m.padStart(2, "0")}/${y}`;
}

/** "19:30" -> "7:30 pm" for guest-facing display. Passes through anything else. */
export function formatTime12h(time: string | null | undefined): string {
  if (!time) return "";
  const m = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!m) return time;
  const h24 = Number(m[1]);
  if (h24 > 23) return time;
  const suffix = h24 >= 12 ? "pm" : "am";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m[2]} ${suffix}`;
}

export function formatRelativeTime(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * An unpaid pledge ("claimed") only holds its goal for this many days.
 * After that it is treated as expired everywhere (goal progress, public
 * page, dashboard totals) so one forgotten/mischievous claim cannot lock
 * a goal forever. The row is kept: if the money did arrive late, the
 * couple can still mark it received. Expiry is computed from createdAt,
 * no background job needed.
 */
export const CLAIM_HOLD_DAYS = 14;

export function claimHoldExpiresAt(claim: {
  createdAt: string | Date;
}): Date {
  const created =
    typeof claim.createdAt === "string" ? new Date(claim.createdAt) : claim.createdAt;
  return new Date(created.getTime() + CLAIM_HOLD_DAYS * 24 * 60 * 60 * 1000);
}

export function isClaimExpired(
  claim: { status: string; createdAt?: string | Date | null },
  now: number = Date.now()
): boolean {
  if (claim.status !== "claimed" || !claim.createdAt) return false;
  return claimHoldExpiresAt({ createdAt: claim.createdAt }).getTime() <= now;
}

/** A claim that currently counts toward a goal: received, or a live pledge. */
export function isActiveClaim(
  claim: { status: string; createdAt?: string | Date | null },
  now: number = Date.now()
): boolean {
  if (claim.status === "received") return true;
  if (claim.status === "claimed") return !isClaimExpired(claim, now);
  return false;
}

export function isNeedsReview(claim: { status: string; createdAt: string | Date }): boolean {
  if (claim.status !== "claimed" || isClaimExpired(claim)) return false;
  const created =
    typeof claim.createdAt === "string" ? new Date(claim.createdAt) : claim.createdAt;
  const ageDays = (Date.now() - created.getTime()) / (1000 * 60 * 60 * 24);
  // Flag a week in, while there is still time to chase before expiry.
  return ageDays >= 7;
}

export const MAX_WEDDING_PHOTOS = 6;

export function parseWeddingPhotos(raw: unknown): string[] {
  let value = raw;
  if (typeof raw === "string") {
    if (!raw.trim()) return [];
    try {
      value = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, MAX_WEDDING_PHOTOS);
}

export function normalizeIndianPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("91") && /^91[6-9]\d{9}$/.test(digits)) {
    return `+${digits}`;
  }
  // Allow any 10 digits for prototype flexibility (e.g. demo numbers)
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+${digits}`;
  }
  return null;
}

export function displayPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    const local = digits.slice(2);
    return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  }
  return phone;
}

const UPI_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,64}$/;

export function isValidUpiId(upiId: string): boolean {
  return UPI_REGEX.test(upiId.trim());
}

export function buildUpiLink(params: {
  upiId: string;
  coupleName: string;
  amount?: number | null;
  note?: string;
}): string {
  const sp = new URLSearchParams();
  sp.set("pa", params.upiId.trim());
  sp.set("pn", params.coupleName.trim());
  if (params.amount && params.amount > 0) {
    sp.set("am", String(params.amount));
  }
  sp.set("cu", "INR");
  if (params.note) {
    sp.set("tn", params.note.slice(0, 80));
  }
  return `upi://pay?${sp.toString()}`;
}

export function generateWeddingSlug(partner1: string, partner2: string): string {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 18);

  const p1 = clean(partner1) || "couple";
  const p2 = clean(partner2) || "wedding";
  // The slug is the only thing guarding the public page, so the suffix
  // must not be guessable: 10 crypto-random chars from a 31-char
  // unambiguous alphabet (~49 bits), not Math.random() x4.
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(10);
  globalThis.crypto.getRandomValues(bytes);
  let suffix = "";
  for (const b of bytes) {
    suffix += chars[b % chars.length];
  }
  return `${p1}-and-${p2}-${suffix}`;
}

export type ComputedGoalStatus = "open" | "partly_funded" | "claimed" | "funded";

export interface GoalProgressSummary {
  receivedAmount: number;
  pledgedAmount: number;
  totalCommitted: number;
  activeClaimCount: number;
  receivedClaimCount: number;
  displayStatus: ComputedGoalStatus;
  canClaim: boolean;
}

export function computeGoalProgress(
  goal: Pick<Goal, "type" | "targetAmount" | "allowOverfund" | "status">,
  goalClaims: Array<
    Pick<Claim, "status" | "amount"> & { createdAt?: string | Date | null }
  >
): GoalProgressSummary {
  const activeClaims = goalClaims.filter((c) => isActiveClaim(c));
  const receivedClaims = activeClaims.filter((c) => c.status === "received");
  const pledgedClaims = activeClaims.filter((c) => c.status === "claimed");

  const receivedAmount = receivedClaims.reduce((sum, c) => sum + (c.amount ?? 0), 0);
  const pledgedAmount = pledgedClaims.reduce((sum, c) => sum + (c.amount ?? 0), 0);
  const totalCommitted = receivedAmount + pledgedAmount;

  if (goal.type === "item") {
    const isTaken = activeClaims.length > 0 || goal.status === "funded";
    return {
      receivedAmount,
      pledgedAmount,
      totalCommitted,
      activeClaimCount: activeClaims.length,
      receivedClaimCount: receivedClaims.length,
      displayStatus: isTaken ? "claimed" : "open",
      canClaim: !isTaken && goal.status === "open",
    };
  }

  if (goal.type === "contribution") {
    const target = goal.targetAmount ?? 0;
    const isTargetMet = target > 0 && totalCommitted >= target;
    const isManuallyFunded = goal.status === "funded";

    let displayStatus: ComputedGoalStatus = "open";
    if (isManuallyFunded || isTargetMet) {
      displayStatus = "funded";
    } else if (totalCommitted > 0) {
      displayStatus = "partly_funded";
    }

    const canClaim =
      goal.status === "open" && (!isTargetMet || goal.allowOverfund);

    return {
      receivedAmount,
      pledgedAmount,
      totalCommitted,
      activeClaimCount: activeClaims.length,
      receivedClaimCount: receivedClaims.length,
      displayStatus,
      canClaim,
    };
  }

  // Open goal
  const isManuallyFunded = goal.status === "funded";
  return {
    receivedAmount,
    pledgedAmount,
    totalCommitted,
    activeClaimCount: activeClaims.length,
    receivedClaimCount: receivedClaims.length,
    displayStatus: isManuallyFunded ? "funded" : "open",
    canClaim: goal.status === "open",
  };
}

/**
 * Strict "YYYY-MM-DD" calendar-date check: rejects free text and
 * impossible dates (31 Feb must not silently become March).
 */
export function isValidCalendarDate(value: string | null | undefined): boolean {
  if (!value) return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
}

/** Today as YYYY-MM-DD in UTC; a date is "past" only if before today. */
export function todayCalendarDate(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function isPastCalendarDate(value: string, now: Date = new Date()): boolean {
  return isValidCalendarDate(value) && value.trim() < todayCalendarDate(now);
}

/** "HH:MM" 24-hour clock check for event times. */
export function isValidEventTime(value: string | null | undefined): boolean {
  if (!value) return false;
  const m = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!m) return false;
  return Number(m[1]) <= 23 && Number(m[2]) <= 59;
}

/**
 * Chronological event order: by date (undated events belong to the
 * wedding day), then time, then the couple's manual sort order.
 * Multi-day functions must never render out of order.
 */
export function sortWeddingEvents<
  T extends { eventDate?: string | null; time: string; sortOrder?: number }
>(events: T[], weddingDate?: string | null): T[] {
  const dateKey = (e: T) =>
    e.eventDate && isValidCalendarDate(e.eventDate)
      ? e.eventDate
      : weddingDate && isValidCalendarDate(weddingDate)
        ? weddingDate
        : "9999-12-31";
  return [...events].sort((a, b) => {
    const byDate = dateKey(a).localeCompare(dateKey(b));
    if (byDate !== 0) return byDate;
    const byTime = a.time.localeCompare(b.time);
    if (byTime !== 0) return byTime;
    return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
  });
}
