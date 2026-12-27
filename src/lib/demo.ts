/**
 * The public demo wedding. Pure constants (no DB import) so client
 * components can recognise the demo too.
 *
 * The demo is read-only: gifting/payment is blocked server-side for
 * this slug, and its payment id is deliberately fake (`.invalid`
 * can never resolve to a real account) so nobody can send it money
 * even if a payment UI is reached by mistake.
 */
export const DEMO_SLUG = "priya-and-rohan-x7k2";
/** Local seed demo (scripts/seed-local.mjs) — also read-only. */
export const LOCAL_DEMO_SLUG = "aarav-diya-demo";
export const DEMO_UPI_ID = "areone-demo-do-not-pay@example.invalid";

export function isDemoSlug(slug: string | null | undefined): boolean {
  return slug === DEMO_SLUG || slug === LOCAL_DEMO_SLUG;
}
