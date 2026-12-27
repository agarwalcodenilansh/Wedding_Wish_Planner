/**
 * International phone handling (E.164).
 *
 * The rule that matters: a bare national number is NEVER silently
 * assumed to be Indian (or any country). It is only interpreted in a
 * country the caller explicitly supplies — e.g. the country picker
 * visible in the login UI, whose default is India (+91) and is shown
 * to the user. A number typed with a leading "+" (or "00") carries
 * its own country code and is validated against that country.
 */

export interface PhoneCountry {
  /** ISO 3166-1 alpha-2 */
  code: string;
  name: string;
  /** Dialling code without "+", e.g. "91" */
  dialCode: string;
  /** Example national number, for placeholders */
  example: string;
  /** Accepted national-number lengths (digits, no trunk 0) */
  nationalLengths: number[];
  /** Optional pattern the national number must match */
  pattern?: RegExp;
  /** Default currency for weddings from this country (hint only) */
  currency: string;
  /** Default IANA timezone hint */
  timezone: string;
}

export const PHONE_COUNTRIES: PhoneCountry[] = [
  { code: "IN", name: "India", dialCode: "91", example: "98765 43210", nationalLengths: [10], pattern: /^[6-9]\d{9}$/, currency: "INR", timezone: "Asia/Kolkata" },
  { code: "US", name: "United States", dialCode: "1", example: "(415) 555-0132", nationalLengths: [10], pattern: /^[2-9]\d{2}[2-9]\d{6}$/, currency: "USD", timezone: "America/New_York" },
  { code: "GB", name: "United Kingdom", dialCode: "44", example: "07123 456789", nationalLengths: [10], pattern: /^7\d{9}$/, currency: "GBP", timezone: "Europe/London" },
  { code: "AE", name: "UAE", dialCode: "971", example: "050 123 4567", nationalLengths: [9], pattern: /^5\d{8}$/, currency: "AED", timezone: "Asia/Dubai" },
  { code: "CA", name: "Canada", dialCode: "1", example: "(416) 555-0132", nationalLengths: [10], pattern: /^[2-9]\d{2}[2-9]\d{6}$/, currency: "CAD", timezone: "America/Toronto" },
  { code: "AU", name: "Australia", dialCode: "61", example: "0412 345 678", nationalLengths: [9], pattern: /^4\d{8}$/, currency: "AUD", timezone: "Australia/Sydney" },
  { code: "SG", name: "Singapore", dialCode: "65", example: "8123 4567", nationalLengths: [8], pattern: /^[689]\d{7}$/, currency: "SGD", timezone: "Asia/Singapore" },
  { code: "DE", name: "Germany", dialCode: "49", example: "0151 23456789", nationalLengths: [10, 11], pattern: /^1[5-7]\d{8,9}$/, currency: "EUR", timezone: "Europe/Berlin" },
  { code: "FR", name: "France", dialCode: "33", example: "06 12 34 56 78", nationalLengths: [9], pattern: /^[67]\d{8}$/, currency: "EUR", timezone: "Europe/Paris" },
  { code: "PK", name: "Pakistan", dialCode: "92", example: "0300 1234567", nationalLengths: [10], pattern: /^3\d{9}$/, currency: "PKR", timezone: "Asia/Karachi" },
  { code: "BD", name: "Bangladesh", dialCode: "880", example: "01712 345678", nationalLengths: [10], pattern: /^1[3-9]\d{8}$/, currency: "BDT", timezone: "Asia/Dhaka" },
  { code: "NP", name: "Nepal", dialCode: "977", example: "9841 234567", nationalLengths: [10], pattern: /^9[678]\d{8}$/, currency: "NPR", timezone: "Asia/Kathmandu" },
  { code: "LK", name: "Sri Lanka", dialCode: "94", example: "077 123 4567", nationalLengths: [9], pattern: /^7\d{8}$/, currency: "LKR", timezone: "Asia/Colombo" },
  { code: "NZ", name: "New Zealand", dialCode: "64", example: "021 123 4567", nationalLengths: [8, 9, 10], pattern: /^2\d{7,9}$/, currency: "NZD", timezone: "Pacific/Auckland" },
  { code: "ZA", name: "South Africa", dialCode: "27", example: "082 123 4567", nationalLengths: [9], pattern: /^[6-8]\d{8}$/, currency: "ZAR", timezone: "Africa/Johannesburg" },
  { code: "IE", name: "Ireland", dialCode: "353", example: "087 123 4567", nationalLengths: [9], pattern: /^8[3-9]\d{7}$/, currency: "EUR", timezone: "Europe/Dublin" },
  { code: "NL", name: "Netherlands", dialCode: "31", example: "06 12345678", nationalLengths: [9], pattern: /^6\d{8}$/, currency: "EUR", timezone: "Europe/Amsterdam" },
  { code: "CH", name: "Switzerland", dialCode: "41", example: "078 123 45 67", nationalLengths: [9], pattern: /^7[5-9]\d{7}$/, currency: "CHF", timezone: "Europe/Zurich" },
  { code: "ES", name: "Spain", dialCode: "34", example: "612 34 56 78", nationalLengths: [9], pattern: /^[67]\d{8}$/, currency: "EUR", timezone: "Europe/Madrid" },
  { code: "IT", name: "Italy", dialCode: "39", example: "312 345 6789", nationalLengths: [9, 10], pattern: /^3\d{8,9}$/, currency: "EUR", timezone: "Europe/Rome" },
  { code: "QA", name: "Qatar", dialCode: "974", example: "5512 3456", nationalLengths: [8], pattern: /^[3-7]\d{7}$/, currency: "QAR", timezone: "Asia/Qatar" },
  { code: "SA", name: "Saudi Arabia", dialCode: "966", example: "050 123 4567", nationalLengths: [9], pattern: /^5\d{8}$/, currency: "SAR", timezone: "Asia/Riyadh" },
  { code: "KW", name: "Kuwait", dialCode: "965", example: "9912 3456", nationalLengths: [8], pattern: /^[5-9]\d{7}$/, currency: "KWD", timezone: "Asia/Kuwait" },
  { code: "MY", name: "Malaysia", dialCode: "60", example: "012-345 6789", nationalLengths: [9, 10], pattern: /^1\d{8,9}$/, currency: "MYR", timezone: "Asia/Kuala_Lumpur" },
  { code: "ID", name: "Indonesia", dialCode: "62", example: "0812 3456 7890", nationalLengths: [9, 10, 11, 12], pattern: /^8\d{8,11}$/, currency: "IDR", timezone: "Asia/Jakarta" },
  { code: "PH", name: "Philippines", dialCode: "63", example: "0917 123 4567", nationalLengths: [10], pattern: /^9\d{9}$/, currency: "PHP", timezone: "Asia/Manila" },
  { code: "TH", name: "Thailand", dialCode: "66", example: "081 234 5678", nationalLengths: [9], pattern: /^[689]\d{8}$/, currency: "THB", timezone: "Asia/Bangkok" },
  { code: "JP", name: "Japan", dialCode: "81", example: "090 1234 5678", nationalLengths: [10], pattern: /^[789]0\d{8}$/, currency: "JPY", timezone: "Asia/Tokyo" },
  { code: "KR", name: "South Korea", dialCode: "82", example: "010 1234 5678", nationalLengths: [10], pattern: /^10\d{8}$/, currency: "KRW", timezone: "Asia/Seoul" },
  { code: "BR", name: "Brazil", dialCode: "55", example: "11 91234 5678", nationalLengths: [11], pattern: /^\d{2}9\d{8}$/, currency: "BRL", timezone: "America/Sao_Paulo" },
];

export const DEFAULT_PHONE_COUNTRY = "IN";

export function phoneCountryByCode(code: string | null | undefined): PhoneCountry | null {
  if (!code) return null;
  return PHONE_COUNTRIES.find((c) => c.code === code.toUpperCase()) ?? null;
}

function validateNational(country: PhoneCountry, national: string): boolean {
  if (!country.nationalLengths.includes(national.length)) return false;
  if (country.pattern && !country.pattern.test(national)) return false;
  return true;
}

/**
 * Parse an international (+/00) number. Returns E.164 or null.
 * Known dial codes are validated per-country; unknown dial codes are
 * accepted as generic E.164 (7–15 digits, first digit non-zero) so a
 * couple from a country we have not listed is still not locked out.
 */
function normalizeInternational(digits: string): string | null {
  if (digits.length < 7 || digits.length > 15 || digits.startsWith("0")) return null;
  // Longest dial-code match wins (971 before 97…, 1 last).
  const sorted = [...PHONE_COUNTRIES].sort(
    (a, b) => b.dialCode.length - a.dialCode.length
  );
  for (const country of sorted) {
    if (!digits.startsWith(country.dialCode)) continue;
    const national = digits.slice(country.dialCode.length);
    // US/CA share +1: either validating is fine, E.164 is identical.
    if (validateNational(country, national)) return `+${digits}`;
    // A known dial code with an invalid national part is invalid,
    // unless a longer/other code could still match (handled by order).
    const otherMatch = sorted.some(
      (c) =>
        c !== country &&
        digits.startsWith(c.dialCode) &&
        validateNational(c, digits.slice(c.dialCode.length))
    );
    return otherMatch ? `+${digits}` : null;
  }
  return `+${digits}`;
}

export interface NormalizePhoneOptions {
  /**
   * Country context for a bare national number, e.g. from a visible
   * country picker. Omit/null means: only +<country code> numbers are
   * accepted — never guess a country.
   */
  defaultCountry?: string | null;
}

/** Normalize to E.164 ("+14155550132") or return null if invalid. */
export function normalizePhone(
  input: string,
  options: NormalizePhoneOptions = {}
): string | null {
  const raw = String(input ?? "").trim();
  if (!raw) return null;

  const hasPlus = raw.startsWith("+");
  let digits = raw.replace(/\D/g, "");
  if (!digits) return null;

  if (hasPlus) return normalizeInternational(digits);
  if (digits.startsWith("00") && digits.length > 9) {
    return normalizeInternational(digits.slice(2));
  }

  const country = phoneCountryByCode(options.defaultCountry);
  if (!country) return null; // no silent country assumption

  // Already carries its dial code (e.g. "91 98765 43210" with IN picked,
  // or "1 415 555 0132" with US picked).
  if (
    digits.startsWith(country.dialCode) &&
    validateNational(country, digits.slice(country.dialCode.length))
  ) {
    return `+${digits}`;
  }
  // Strip a national trunk 0 (07123… in GB, 050… in AE, 098765… in IN).
  if (digits.startsWith("0")) digits = digits.slice(1);
  if (validateNational(country, digits)) {
    return `+${country.dialCode}${digits}`;
  }
  return null;
}

/** Which listed country an E.164 number belongs to, if known. */
export function countryForE164(phone: string): PhoneCountry | null {
  const digits = phone.replace(/\D/g, "");
  const sorted = [...PHONE_COUNTRIES].sort(
    (a, b) => b.dialCode.length - a.dialCode.length
  );
  for (const country of sorted) {
    if (
      digits.startsWith(country.dialCode) &&
      validateNational(country, digits.slice(country.dialCode.length))
    ) {
      return country;
    }
  }
  return null;
}

/** Human display: "+91 98765 43210", "+1 415 555 0132", else E.164. */
export function displayPhone(phone: string | null | undefined): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  const country = countryForE164(phone);
  if (!country) return phone.startsWith("+") ? phone : `+${digits}`;
  const national = digits.slice(country.dialCode.length);
  const grouped =
    country.code === "IN"
      ? `${national.slice(0, 5)} ${national.slice(5)}`
      : country.dialCode === "1"
        ? `${national.slice(0, 3)} ${national.slice(3, 6)} ${national.slice(6)}`
        : national.replace(/(\d{3})(?=\d)/g, "$1 ").trim();
  return `+${country.dialCode} ${grouped}`;
}

export function phoneErrorMessage(countryCode?: string | null): string {
  const country = phoneCountryByCode(countryCode);
  if (country) {
    return `Please enter a valid ${country.name} mobile number (e.g. ${country.example}), or include your country code like +44.`;
  }
  return "Please enter your number with its country code, like +1 415 555 0132 or +91 98765 43210.";
}
