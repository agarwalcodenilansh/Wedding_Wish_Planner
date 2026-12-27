/**
 * OTP delivery abstraction — phone (SMS/WhatsApp) and email
 * (code + magic link share the same one-time code).
 *
 * Production must use a real provider configured via OTP_PROVIDER
 * (phone) / EMAIL_PROVIDER (email) + provider credentials. Until one
 * is wired, production fails closed with a clear 503 instead of
 * leaking the code in the API response. No fake integrations.
 *
 * Local development may surface the code/link so the flow can be
 * tested without a paid gateway. That path is impossible in
 * production (NODE_ENV check, not just env config).
 */

export type AuthChannel = "phone" | "email";

export class OtpNotConfiguredError extends Error {
  channel: AuthChannel;
  constructor(channel: AuthChannel, provider: string | undefined) {
    const envName = channel === "email" ? "EMAIL_PROVIDER" : "OTP_PROVIDER";
    super(
      `${channel === "email" ? "Email" : "OTP"} provider is not configured ` +
        `(${envName}=${provider ?? "unset"}). Refusing to return the code in the API response.`
    );
    this.name = "OtpNotConfiguredError";
    this.channel = channel;
  }
}

function configuredProvider(channel: AuthChannel): string | undefined {
  const raw =
    channel === "email" ? process.env.EMAIL_PROVIDER : process.env.OTP_PROVIDER;
  return raw?.trim().toLowerCase() || undefined;
}

function isDevDelivery(channel: AuthChannel): boolean {
  const provider = configuredProvider(channel);
  return (
    process.env.NODE_ENV !== "production" && (!provider || provider === "dev")
  );
}

/**
 * Fail fast — before a code is stored — when no delivery path exists,
 * so production never creates a live code nobody received.
 */
export function assertOtpDeliveryConfigured(channel: AuthChannel = "phone"): void {
  if (isDevDelivery(channel)) return;
  // TODO: a real provider must be implemented in deliverOtp below and
  // recognised here before production login can work:
  //   phone: MSG91 / Twilio Verify / WhatsApp auth template
  //   email: Resend / SES / Postmark (send code + magic link)
  throw new OtpNotConfiguredError(channel, configuredProvider(channel));
}

export interface OtpDelivery {
  /** Dev only: the code, shown in the UI. Never set in production. */
  devOtp?: string;
  /** Dev only (email): magic link carrying the same one-time code. */
  devMagicLink?: string;
}

export async function deliverOtp(
  channel: AuthChannel,
  identifier: string,
  code: string,
  requestUrl?: string
): Promise<OtpDelivery> {
  if (isDevDelivery(channel)) {
    if (channel === "email") {
      const base = requestUrl ? new URL(requestUrl).origin : "";
      const link =
        `${base}/couple/login?email=${encodeURIComponent(identifier)}` +
        `&code=${encodeURIComponent(code)}`;
      return { devOtp: code, devMagicLink: link };
    }
    return { devOtp: code };
  }

  // TODO(Sprint 3 follow-up): implement the chosen providers here.
  // They must send `code` to `identifier` and throw on failure.
  void identifier;
  throw new OtpNotConfiguredError(channel, configuredProvider(channel));
}

/** Normalize an email identity, or null if it is not a plausible address. */
export function normalizeEmail(input: string): string | null {
  const email = String(input ?? "").trim().toLowerCase();
  if (email.length < 5 || email.length > 254) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return null;
  return email;
}
