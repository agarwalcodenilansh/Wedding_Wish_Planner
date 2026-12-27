/**
 * Sprint 3 global-foundation smoke tests (no framework needed):
 *   node scripts/test-global.mjs
 * Imports the pure TS libs directly (Node type-stripping).
 */
import assert from "node:assert";
import { normalizePhone, displayPhone } from "../src/lib/phone.ts";
import { formatMoney, currencyInfo, availablePaymentMethods } from "../src/lib/money.ts";
import { sideLabel, dietLabel, isValidTimezone, zonedMidnightUtc } from "../src/lib/cultural.ts";

let n = 0;
const eq = (a, b, msg) => { assert.strictEqual(a, b, msg); n++; };

// --- Phone: explicit country context, never silent +91 ---
eq(normalizePhone("9876543210", { defaultCountry: "IN" }), "+919876543210", "IN national");
eq(normalizePhone("098765 43210", { defaultCountry: "IN" }), "+919876543210", "IN trunk 0");
eq(normalizePhone("+91 98765 43210"), "+919876543210", "IN intl");
eq(normalizePhone("4155550132", { defaultCountry: "US" }), "+14155550132", "US national");
eq(normalizePhone("+1 (415) 555-0132"), "+14155550132", "US intl");
eq(normalizePhone("07123 456789", { defaultCountry: "GB" }), "+447123456789", "UK trunk 0");
eq(normalizePhone("+44 7123 456789"), "+447123456789", "UK intl");
eq(normalizePhone("050 123 4567", { defaultCountry: "AE" }), "+971501234567", "UAE trunk 0");
eq(normalizePhone("+971 50 123 4567"), "+971501234567", "UAE intl");
eq(normalizePhone("0033 6 12 34 56 78"), "+33612345678", "00 prefix FR");
// A US 10-digit number must NOT become +91 without IN context:
eq(normalizePhone("4155550132"), null, "bare number, no country -> null");
eq(normalizePhone("4155550132", { defaultCountry: "IN" }), null, "US number under IN picker rejected (starts 4)");
eq(normalizePhone("12345", { defaultCountry: "IN" }), null, "too short");
eq(normalizePhone("+91 1234567890"), null, "IN invalid prefix");
eq(normalizePhone("+44 2123 456789"), null, "UK non-mobile rejected");
eq(normalizePhone("not a phone", { defaultCountry: "US" }), null, "garbage");
eq(displayPhone("+919876543210"), "+91 98765 43210", "display IN");
eq(displayPhone("+14155550132"), "+1 415 555 0132", "display US");

// --- Money ---
eq(formatMoney(2100, "INR"), "₹2,100", "INR format");
eq(formatMoney(100000, "INR"), "₹1,00,000", "INR grouping");
eq(formatMoney(50, "USD"), "$50", "USD format");
eq(formatMoney(250, "GBP"), "£250", "GBP format");
assert.ok(formatMoney(250, "AED").includes("250"), "AED format"); n++;
eq(currencyInfo("USD").claimMin, 5, "USD claim min");
eq(currencyInfo("INR").claimMin, 100, "INR claim min");
assert.deepStrictEqual(
  availablePaymentMethods({ upiId: null, paymentLink: "https://paypal.me/x", bankDetails: null }),
  ["payment_link", "cash"], "PayPal-only methods"); n++;
assert.deepStrictEqual(
  availablePaymentMethods({ upiId: "a@okbank", paymentLink: null, bankDetails: "IBAN..." }),
  ["upi", "bank", "cash"], "UPI+bank methods"); n++;

// --- Cultural model ---
eq(sideLabel("bride", "Priya", "Rohan"), "Priya's side", "partner side 1");
eq(sideLabel("groom", "Priya", "Rohan"), "Rohan's side", "partner side 2");
eq(sideLabel("both", "Alex", "Sam"), "Both sides", "both sides");
eq(dietLabel("halal"), "Halal", "diet halal");
eq(dietLabel("kosher"), "Kosher", "diet kosher");
eq(dietLabel("vegan"), "Vegan", "diet vegan");
eq(isValidTimezone("America/New_York"), true, "tz valid");
eq(isValidTimezone("Mars/Olympus"), false, "tz invalid");
// Midnight 14 Feb 2027 in Kolkata = 13 Feb 18:30 UTC; in New York = 14 Feb 05:00 UTC
eq(new Date(zonedMidnightUtc("2027-02-14", "Asia/Kolkata")).toISOString(), "2027-02-13T18:30:00.000Z", "Kolkata midnight");
eq(new Date(zonedMidnightUtc("2027-02-14", "America/New_York")).toISOString(), "2027-02-14T05:00:00.000Z", "NY midnight");

console.log(`✅ test-global: ${n} assertions passed`);
