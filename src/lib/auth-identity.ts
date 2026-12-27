import { normalizePhone, phoneErrorMessage } from "@/lib/phone";
import { normalizeEmail, type AuthChannel } from "@/lib/otp";

export interface ResolvedIdentity {
  channel: AuthChannel;
  identifier: string;
}

/**
 * Resolve {channel, phone, country} or {channel:"email", email} from a
 * request body to a normalized identity. Phone numbers without a
 * country code are only read in the explicitly supplied `country`
 * (the visible picker); with neither, they are rejected — never
 * silently treated as Indian.
 */
export function resolveIdentity(
  body: Record<string, unknown>
): ResolvedIdentity | { error: string } {
  const channel: AuthChannel = body.channel === "email" ? "email" : "phone";
  if (channel === "email") {
    const email = normalizeEmail(String(body.email ?? ""));
    if (!email) return { error: "Please enter a valid email address." };
    return { channel, identifier: email };
  }
  const country =
    typeof body.country === "string" && body.country.trim()
      ? body.country.trim().toUpperCase()
      : null;
  const phone = normalizePhone(String(body.phone ?? ""), {
    defaultCountry: country,
  });
  if (!phone) return { error: phoneErrorMessage(country) };
  return { channel, identifier: phone };
}
