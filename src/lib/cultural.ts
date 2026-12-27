/**
 * Cultural model helpers: partner-named guest sides, global diet
 * options, and wedding timezones.
 *
 * Guest `side` values stay 'bride' | 'groom' | 'both' in the database
 * (no migration, no broken rows) but are only ever *labelled* with
 * the partners' names: 'bride' = partner 1's side, 'groom' =
 * partner 2's side. A same-sex, interfaith or non-Indian couple
 * never sees "ladki wale / ladke wale" unless those are their names.
 */

export type GuestSide = "bride" | "groom" | "both";

export function sideLabel(
  side: string,
  partner1Name: string,
  partner2Name: string,
  lang: "en" | "hi" = "en"
): string {
  const p1 = partner1Name.trim() || "Partner 1";
  const p2 = partner2Name.trim() || "Partner 2";
  if (side === "bride") return lang === "hi" ? `${p1} की ओर से` : `${p1}'s side`;
  if (side === "groom") return lang === "hi" ? `${p2} की ओर से` : `${p2}'s side`;
  return lang === "hi" ? "दोनों की ओर से" : "Both sides";
}

export interface DietOption {
  value: string;
  en: string;
  hi: string;
}

export const DIET_OPTIONS: DietOption[] = [
  { value: "veg", en: "Vegetarian", hi: "शाकाहारी (Veg)" },
  { value: "non-veg", en: "Non-vegetarian", hi: "मांसाहारी (Non-veg)" },
  { value: "vegan", en: "Vegan", hi: "वीगन (Vegan)" },
  { value: "jain", en: "Jain (no onion/garlic)", hi: "जैन (बिना लहसुन-प्याज़)" },
  { value: "halal", en: "Halal", hi: "हलाल (Halal)" },
  { value: "kosher", en: "Kosher", hi: "कोशर (Kosher)" },
  { value: "gluten-free", en: "Gluten-free", hi: "ग्लूटेन-फ़्री" },
  { value: "allergy", en: "Allergy / other (note below)", hi: "एलर्जी / अन्य (नीचे लिखें)" },
];

export function dietLabel(value: string | null | undefined, lang: "en" | "hi" = "en"): string {
  if (!value) return "";
  const found = DIET_OPTIONS.find((d) => d.value === value);
  return found ? found[lang] : value;
}

export const DEFAULT_TIMEZONE = "Asia/Kolkata";

/** Curated IANA zones for the picker (diaspora + global anchors first). */
export const TIMEZONES: Array<{ value: string; label: string }> = [
  { value: "Asia/Kolkata", label: "India — Kolkata (IST)" },
  { value: "Asia/Dubai", label: "UAE — Dubai (GST)" },
  { value: "Europe/London", label: "UK — London" },
  { value: "America/New_York", label: "US East — New York" },
  { value: "America/Chicago", label: "US Central — Chicago" },
  { value: "America/Denver", label: "US Mountain — Denver" },
  { value: "America/Los_Angeles", label: "US West — Los Angeles" },
  { value: "America/Toronto", label: "Canada — Toronto" },
  { value: "America/Vancouver", label: "Canada — Vancouver" },
  { value: "Australia/Sydney", label: "Australia — Sydney" },
  { value: "Australia/Melbourne", label: "Australia — Melbourne" },
  { value: "Australia/Perth", label: "Australia — Perth" },
  { value: "Pacific/Auckland", label: "New Zealand — Auckland" },
  { value: "Asia/Singapore", label: "Singapore" },
  { value: "Asia/Karachi", label: "Pakistan — Karachi" },
  { value: "Asia/Dhaka", label: "Bangladesh — Dhaka" },
  { value: "Asia/Kathmandu", label: "Nepal — Kathmandu" },
  { value: "Asia/Colombo", label: "Sri Lanka — Colombo" },
  { value: "Asia/Qatar", label: "Qatar — Doha" },
  { value: "Asia/Riyadh", label: "Saudi Arabia — Riyadh" },
  { value: "Asia/Kuwait", label: "Kuwait" },
  { value: "Asia/Kuala_Lumpur", label: "Malaysia — Kuala Lumpur" },
  { value: "Asia/Jakarta", label: "Indonesia — Jakarta" },
  { value: "Asia/Manila", label: "Philippines — Manila" },
  { value: "Asia/Bangkok", label: "Thailand — Bangkok" },
  { value: "Asia/Tokyo", label: "Japan — Tokyo" },
  { value: "Asia/Seoul", label: "South Korea — Seoul" },
  { value: "Europe/Berlin", label: "Germany — Berlin" },
  { value: "Europe/Paris", label: "France — Paris" },
  { value: "Europe/Dublin", label: "Ireland — Dublin" },
  { value: "Europe/Amsterdam", label: "Netherlands — Amsterdam" },
  { value: "Europe/Zurich", label: "Switzerland — Zurich" },
  { value: "Europe/Madrid", label: "Spain — Madrid" },
  { value: "Europe/Rome", label: "Italy — Rome" },
  { value: "Africa/Johannesburg", label: "South Africa — Johannesburg" },
  { value: "America/Sao_Paulo", label: "Brazil — São Paulo" },
  { value: "UTC", label: "UTC" },
];

export function isValidTimezone(value: unknown): value is string {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: value.trim() });
    return true;
  } catch {
    return false;
  }
}

export function normalizeTimezone(value: unknown): string {
  return isValidTimezone(value) ? (value as string).trim() : DEFAULT_TIMEZONE;
}

/** Short zone label like "IST", "EST", "GST" for a date in that zone. */
export function timezoneAbbreviation(
  timezone: string,
  date: Date = new Date(),
  lang: "en" | "hi" = "en"
): string {
  try {
    const parts = new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-US", {
      timeZone: timezone,
      timeZoneName: "short",
    }).formatToParts(date);
    return parts.find((p) => p.type === "timeZoneName")?.value ?? timezone;
  } catch {
    return timezone;
  }
}

export function timezoneLabel(timezone: string): string {
  return TIMEZONES.find((t) => t.value === timezone)?.label ?? timezone.replace(/_/g, " ");
}

/**
 * UTC instant of local midnight on `dateStr` (YYYY-MM-DD) in `timezone`.
 * Used for the countdown so "days to go" is counted in the wedding's
 * own timezone, not the guest's browser timezone.
 */
export function zonedMidnightUtc(dateStr: string, timezone: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  // Guess UTC midnight, then correct by the zone's offset at that guess.
  let guess = Date.UTC(y, mo - 1, d);
  for (let i = 0; i < 2; i++) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hour12: false,
    }).formatToParts(new Date(guess));
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
    const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"), get("second"));
    const offset = asUtc - guess;
    const corrected = Date.UTC(y, mo - 1, d) - offset;
    if (corrected === guess) break;
    guess = corrected;
  }
  return guess;
}
