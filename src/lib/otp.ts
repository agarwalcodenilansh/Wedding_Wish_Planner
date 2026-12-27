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

export class OtpNotConfiguredError extends Error {
  constructor(provider: string | undefined) {
    super(
      `OTP provider is not configured (OTP_PROVIDER=${provider ?? "unset"}). ` +
        "Refusing to return the OTP in the API response."
    );
    this.name = "OtpNotConfiguredError";
  }
}

function configuredProvider(): string | undefined {
  return process.env.OTP_PROVIDER?.trim().toLowerCase() || undefined;
}

function isDevDelivery(provider: string | undefined): boolean {
  return (
    process.env.NODE_ENV !== "production" && (!provider || provider === "dev")
  );
}

/**
 * Fail fast — before a code is stored — when no delivery path exists,
 * so production never creates a live code nobody received.
 */
export function assertOtpDeliveryConfigured(): void {
  const provider = configuredProvider();
  if (isDevDelivery(provider)) return;
  // TODO: a real provider (MSG91 / Twilio Verify / WhatsApp auth
  // template) must be implemented in deliverOtp below and recognised
  // here before production login can work.
  throw new OtpNotConfiguredError(provider);
}

export async function deliverOtp(
  phone: string,
  code: string
): Promise<{ devOtp?: string }> {
  const provider = configuredProvider();

  if (isDevDelivery(provider)) {
    return { devOtp: code };
  }

  // TODO(Sprint 1 follow-up): implement the chosen provider here.
  // It must send `code` to `phone` and throw on failure.
  void phone;
  throw new OtpNotConfiguredError(provider);
}
