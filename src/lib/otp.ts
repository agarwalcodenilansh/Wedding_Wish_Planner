/**
 * OTP delivery.
 *
 * Production must use a real provider (SMS/WhatsApp) configured via
 * OTP_PROVIDER + provider credentials. Until that is wired, production
 * fails closed instead of leaking the code in the API response.
 *
 * Local development may surface the code so the flow can be tested
 * without a paid gateway. That path is impossible in production.
 */
export async function deliverOtp(
  phone: string,
  code: string
): Promise<{ devOtp?: string }> {
  const provider = process.env.OTP_PROVIDER?.trim().toLowerCase();

  if (process.env.NODE_ENV !== "production" && (!provider || provider === "dev")) {
    return { devOtp: code };
  }

  // TODO(Sprint 1): implement the chosen provider here
  // (e.g. MSG91 / Twilio Verify / WhatsApp authentication template).
  // It must send `code` to `phone` and throw on failure.
  throw new Error(
    `OTP provider is not configured (OTP_PROVIDER=${provider ?? "unset"}). ` +
      "Refusing to return the OTP in the API response."
  );
}
