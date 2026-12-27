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

export function hashOtp(identifier: string, code: string): string {
  return hashSecret(`otp:${identifier}:${code}`);
}

export function hashSessionToken(token: string): string {
  return hashSecret(`session:${token}`);
}

export function hashClaimCancelToken(token: string): string {
  return hashSecret(`claim-cancel:${token}`);
}

/** Constant-time comparison of two hex digests. */
export function safeEqualHex(a: string, b: string): boolean {
  const ba = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  if (ba.length === 0 || ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}
