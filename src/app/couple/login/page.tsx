"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  KeyRound,
  Phone,
  Sparkles,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

export default function CoupleLoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Redirect if already authenticated
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data?.authenticated) {
          router.replace(data.wedding ? "/couple/dashboard" : "/couple/setup");
        }
      })
      .catch(() => {});
  }, [router]);

  async function requestOtp(phoneInput: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneInput }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.cooldownRemaining) setCooldown(data.cooldownRemaining);
        setError(data.error || "Could not send OTP.");
        return;
      }
      setDevOtp(data.devOtp ?? null);
      setCooldown(data.cooldownSeconds ?? 30);
      setStep("otp");
    } catch {
      setError("Network error while sending OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    await requestOtp(phone);
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, otp }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not verify OTP.");
        return;
      }
      if (data.hasWedding) {
        router.push("/couple/dashboard");
      } else {
        router.push("/couple/setup");
      }
      router.refresh();
    } catch {
      setError("Network error while verifying OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleTryDemo() {
    setPhone("9876543210");
    await requestOtp("9876543210");
  }

  return (
    <div className="invite-stage invite-scope flex min-h-screen flex-col px-4 py-6 sm:px-6">
      <div className="invite-stage-backdrop" aria-hidden />

      <div className="relative z-10 mx-auto w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EEE7DA]/75 transition hover:text-[#FAF7F0]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
      </div>

      <main className="relative z-10 mx-auto my-auto w-full max-w-md py-8">
        <div className="paper-panel rounded-[32px] p-6 sm:p-8">
          <div className="text-center">
            <span className="font-script text-4xl text-[#49463E]">AreOne</span>
            <p className="invite-eyebrow mt-1 text-[#777166]">Couple Access</p>
            <div className="mx-auto mt-4 h-px w-16 bg-[#B7A991]/40" />
          </div>

          <h1 className="mt-5 text-center text-3xl font-normal text-[#49463E] sm:text-4xl">
            {step === "phone" ? "Create or manage your page" : "Enter your 6-digit OTP"}
          </h1>
          <p className="mt-2 text-center text-sm leading-relaxed text-[#777166]">
            {step === "phone"
              ? "Sign in quickly with your phone number. No passwords to remember — and guests never have to log in."
              : `We sent a 6-digit code to +91 ${phone.replace(/\D/g, "").slice(-10)}.`}
          </p>

          {error && (
            <div className="mt-4 rounded-2xl border border-[#85866B]/30 bg-[#85866B]/8 px-4 py-3 text-sm font-medium text-[#696B55]">
              {error}
            </div>
          )}

          {step === "phone" ? (
            <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="couple-phone"
                  className="block text-sm font-medium text-[#49463E]"
                >
                  Mobile number
                </label>
                <div className="flex items-center overflow-hidden rounded-2xl border border-[#D2C5B1] bg-[#FAF7F0] focus-within:border-[#85866B] focus-within:ring-2 focus-within:ring-[#85866B]/20">
                  <span className="flex min-h-[52px] items-center border-r border-[#D9CDBB] bg-[#FAF7F0] px-3.5 text-sm font-semibold text-[#777166]">
                    +91
                  </span>
                  <input
                    id="couple-phone"
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98765 43210"
                    maxLength={14}
                    required
                    className="min-h-[52px] w-full px-3.5 text-base font-medium tabular-nums text-[#49463E] placeholder:text-[#A3968A] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#85866B] px-5 text-base font-semibold text-white shadow-sm transition hover:bg-[#696B55] disabled:opacity-60"
              >
                <Phone className="h-4 w-4" />
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#D9CDBB]" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-[#F5F0E7] px-3 text-[#8A8275]">
                    Want to explore right away?
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleTryDemo}
                disabled={loading}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#A9782F]/40 bg-[#FDF3E3]/70 px-4 text-sm font-semibold text-[#7A4A0B] transition hover:bg-[#FDF3E3]"
              >
                <Sparkles className="h-4 w-4 text-[#A9782F]" />
                Explore Demo Couple (Priya & Rohan)
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
              {devOtp && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#5E6B4F]/25 bg-[#E9F5EE] px-4 py-3 text-sm text-[#1E4D38]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#5E6B4F]">
                      Prototype OTP Preview
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-bold tracking-widest">
                      {devOtp}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOtp(devOtp)}
                    className="rounded-xl bg-[#5E6B4F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#24553F]"
                  >
                    Fill OTP
                  </button>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="couple-otp"
                  className="block text-sm font-medium text-[#49463E]"
                >
                  6-digit verification code
                </label>
                <input
                  id="couple-otp"
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="• • • • • •"
                  required
                  className="min-h-[54px] w-full rounded-2xl border border-[#D2C5B1] bg-[#FAF7F0] px-4 text-center font-mono text-2xl font-bold tracking-[0.35em] text-[#49463E] placeholder:tracking-normal placeholder:text-[#C4B8AA] focus:border-[#85866B] focus:outline-none focus:ring-2 focus:ring-[#85866B]/20"
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#85866B] px-5 text-base font-semibold text-white shadow-sm transition hover:bg-[#696B55] disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                {loading ? "Verifying..." : "Verify & Continue"}
              </button>

              <div className="flex items-center justify-between pt-1 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setStep("phone");
                    setOtp("");
                    setError(null);
                  }}
                  className="font-medium text-[#777166] hover:text-[#49463E]"
                >
                  Change number
                </button>

                <button
                  type="button"
                  disabled={cooldown > 0 || loading}
                  onClick={() => requestOtp(phone)}
                  className="inline-flex items-center gap-1 font-medium text-[#85866B] disabled:text-[#A3968A]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 flex items-center gap-2 border-t border-[#F0E9DE] pt-4 text-xs text-[#8A8275]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#5E6B4F]" />
            <span>
              We store only what’s needed and you can permanently delete your page anytime.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
