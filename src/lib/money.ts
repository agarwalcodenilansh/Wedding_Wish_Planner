/**
 * Currency-aware money. Amounts are stored as whole major units
 * (rupees, dollars, pounds…) — the pre-existing model — and every
 * display goes through formatMoney so a USD wedding shows $ and an
 * INR wedding keeps Indian digit grouping.
 */

export interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
  /** BCP-47 locale used for grouping/symbol placement */
  locale: string;
  /** Smallest sensible guest gift */
  claimMin: number;
  /** Largest single guest gift we accept */
  claimMax: number;
  /** Smallest contribution-goal target */
  goalMin: number;
  /** Largest contribution-goal target */
  goalMax: number;
  /** Quick-pick amounts in the claim sheet */
  quickAmounts: number[];
  /** Suggested default gift in the claim sheet */
  suggestedAmount: number;
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: "INR", name: "Indian Rupee", symbol: "₹", locale: "en-IN", claimMin: 100, claimMax: 1000000, goalMin: 500, goalMax: 10000000, quickAmounts: [1100, 2100, 5100, 11000], suggestedAmount: 2100 },
  { code: "USD", name: "US Dollar", symbol: "$", locale: "en-US", claimMin: 5, claimMax: 100000, goalMin: 25, goalMax: 1000000, quickAmounts: [25, 50, 100, 250], suggestedAmount: 50 },
  { code: "GBP", name: "British Pound", symbol: "£", locale: "en-GB", claimMin: 5, claimMax: 100000, goalMin: 25, goalMax: 1000000, quickAmounts: [25, 50, 100, 250], suggestedAmount: 50 },
  { code: "EUR", name: "Euro", symbol: "€", locale: "en-IE", claimMin: 5, claimMax: 100000, goalMin: 25, goalMax: 1000000, quickAmounts: [25, 50, 100, 250], suggestedAmount: 50 },
  { code: "AED", name: "UAE Dirham", symbol: "AED", locale: "en-AE", claimMin: 20, claimMax: 500000, goalMin: 100, goalMax: 5000000, quickAmounts: [100, 250, 500, 1000], suggestedAmount: 250 },
  { code: "CAD", name: "Canadian Dollar", symbol: "$", locale: "en-CA", claimMin: 5, claimMax: 100000, goalMin: 25, goalMax: 1000000, quickAmounts: [25, 50, 100, 250], suggestedAmount: 50 },
  { code: "AUD", name: "Australian Dollar", symbol: "$", locale: "en-AU", claimMin: 5, claimMax: 100000, goalMin: 25, goalMax: 1000000, quickAmounts: [25, 50, 100, 250], suggestedAmount: 50 },
  { code: "SGD", name: "Singapore Dollar", symbol: "$", locale: "en-SG", claimMin: 5, claimMax: 100000, goalMin: 25, goalMax: 1000000, quickAmounts: [25, 50, 100, 250], suggestedAmount: 50 },
  { code: "NZD", name: "New Zealand Dollar", symbol: "$", locale: "en-NZ", claimMin: 5, claimMax: 100000, goalMin: 25, goalMax: 1000000, quickAmounts: [25, 50, 100, 250], suggestedAmount: 50 },
  { code: "CHF", name: "Swiss Franc", symbol: "CHF", locale: "de-CH", claimMin: 5, claimMax: 100000, goalMin: 25, goalMax: 1000000, quickAmounts: [25, 50, 100, 250], suggestedAmount: 50 },
  { code: "ZAR", name: "South African Rand", symbol: "R", locale: "en-ZA", claimMin: 50, claimMax: 1000000, goalMin: 250, goalMax: 10000000, quickAmounts: [250, 500, 1000, 2500], suggestedAmount: 500 },
  { code: "PKR", name: "Pakistani Rupee", symbol: "Rs", locale: "en-PK", claimMin: 500, claimMax: 5000000, goalMin: 2500, goalMax: 50000000, quickAmounts: [5000, 10000, 25000, 50000], suggestedAmount: 10000 },
  { code: "BDT", name: "Bangladeshi Taka", symbol: "৳", locale: "en-BD", claimMin: 200, claimMax: 2000000, goalMin: 1000, goalMax: 20000000, quickAmounts: [2000, 5000, 10000, 25000], suggestedAmount: 5000 },
  { code: "NPR", name: "Nepalese Rupee", symbol: "Rs", locale: "en-NP", claimMin: 200, claimMax: 2000000, goalMin: 1000, goalMax: 20000000, quickAmounts: [2000, 5000, 10000, 25000], suggestedAmount: 5000 },
  { code: "LKR", name: "Sri Lankan Rupee", symbol: "Rs", locale: "en-LK", claimMin: 500, claimMax: 5000000, goalMin: 2500, goalMax: 50000000, quickAmounts: [5000, 10000, 25000, 50000], suggestedAmount: 10000 },
  { code: "QAR", name: "Qatari Riyal", symbol: "QAR", locale: "en-QA", claimMin: 20, claimMax: 500000, goalMin: 100, goalMax: 5000000, quickAmounts: [100, 250, 500, 1000], suggestedAmount: 250 },
  { code: "SAR", name: "Saudi Riyal", symbol: "SAR", locale: "en-SA", claimMin: 20, claimMax: 500000, goalMin: 100, goalMax: 5000000, quickAmounts: [100, 250, 500, 1000], suggestedAmount: 250 },
  { code: "KWD", name: "Kuwaiti Dinar", symbol: "KWD", locale: "en-KW", claimMin: 2, claimMax: 50000, goalMin: 10, goalMax: 500000, quickAmounts: [10, 25, 50, 100], suggestedAmount: 25 },
  { code: "MYR", name: "Malaysian Ringgit", symbol: "RM", locale: "en-MY", claimMin: 20, claimMax: 500000, goalMin: 100, goalMax: 5000000, quickAmounts: [100, 250, 500, 1000], suggestedAmount: 250 },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", locale: "ja-JP", claimMin: 500, claimMax: 10000000, goalMin: 2500, goalMax: 100000000, quickAmounts: [5000, 10000, 30000, 50000], suggestedAmount: 10000 },
];

export const DEFAULT_CURRENCY = "INR";

export function currencyInfo(code: string | null | undefined): CurrencyInfo {
  const found = CURRENCIES.find((c) => c.code === (code ?? "").toUpperCase());
  return found ?? CURRENCIES[0];
}

export function isSupportedCurrency(code: unknown): code is string {
  return (
    typeof code === "string" && CURRENCIES.some((c) => c.code === code.toUpperCase())
  );
}

export function normalizeCurrency(code: unknown): string {
  return isSupportedCurrency(code) ? (code as string).toUpperCase() : DEFAULT_CURRENCY;
}

/**
 * Format a whole-unit amount in the wedding's currency.
 * `lang` switches digit locale for Hindi (hi-IN) while keeping the
 * currency itself — a Hindi guest on a USD wedding still sees $.
 */
export function formatMoney(
  amount: number,
  currency: string | null | undefined = DEFAULT_CURRENCY,
  lang?: "en" | "hi"
): string {
  const info = currencyInfo(currency);
  const locale = lang === "hi" ? "hi-IN" : info.locale;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: info.code,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${info.symbol}${amount.toLocaleString(info.locale)}`;
  }
}

/** Payment methods a guest can be offered, derived from what the couple set up. */
export type PaymentMethod = "upi" | "payment_link" | "bank" | "cash";

export interface PaymentOptions {
  upiId: string | null;
  paymentLink: string | null;
  bankDetails: string | null;
}

/** Methods available for this wedding, in display order. Cash is always possible. */
export function availablePaymentMethods(p: PaymentOptions): PaymentMethod[] {
  const methods: PaymentMethod[] = [];
  if (p.upiId) methods.push("upi");
  if (p.paymentLink) methods.push("payment_link");
  if (p.bankDetails) methods.push("bank");
  methods.push("cash");
  return methods;
}

export function isValidPaymentLink(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" && url.hostname.includes(".");
  } catch {
    return false;
  }
}
