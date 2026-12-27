import crypto from "crypto";

/**
 * Hash a secret (OTP code or session token) before storing it.
 * AUTH_SECRET should be set in production; the dev fallback only
 * keeps local development working and must never protect real users.
 */
export function hashSecret(value: string): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET is required in production");
  }
  return crypto
    .createHmac("sha256", secret ?? "dev-only-insecure-secret")
    .update(value)
    .digest("hex");
}

export function hashOtp(phone: string, code: string): string {
  return hashSecret(`otp:${phone}:${code}`);
}

export function hashSessionToken(token: string): string {
  return hashSecret(`session:${token}`);
}
