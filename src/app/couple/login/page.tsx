"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  KeyRound,
  Mail,
  Phone,
  Sparkles,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { PHONE_COUNTRIES, phoneCountryByCode } from "@/lib/phone";

type Channel = "phone" | "email";

export default function CoupleLoginPage() {
  const router = useRouter();
  const [channel, setChannel] = useState<Channel>("phone");
  const [step, setStep] = useState<"identity" | "otp">("identity");
  // Country is explicit and visible: a bare number is read in this
  // country only. India is the default because most couples are
  // Indian/diaspora — but it is shown, never silently assumed.
  const [country, setCountry] = useState("IN");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [devMagicLink, setDevMagicLink] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const magicHandledRef = useRef(false);

  const selectedCountry = phoneCountryByCode(country) ?? PHONE_COUNTRIES[0];

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const verify = useCallback(
    async (payload: Record<string, string>) => {
      setError(null);
      setLoading(true);
      try {
        const res = await fetch("/api/auth/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data.error || "Could not verify the code.");
          return;
        }
        const template = new URLSearchParams(window.location.search).get("template");
        router.push(
          data.hasWedding
            ? "/couple/dashboard"
            : template
              ? `/couple/setup?template=${encodeURIComponent(template)}`
              : "/couple/setup"
        );
        router.refresh();
      } catch {
        setError("Network error while verifying the code.");
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  // Magic link: /couple/login?email=…&code=… verifies itself.
  useEffect(() => {
    if (magicHandledRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const linkEmail = params.get("email");
    const linkCode = params.get("code");
    if (linkEmail && linkCode) {
      magicHandledRef.current = true;
      /* eslint-disable react-hooks/set-state-in-effect */
      setChannel("email");
      setEmail(linkEmail);
      setOtp(linkCode);
      setStep("otp");
      /* eslint-enable react-hooks/set-state-in-effect */
      void verify({ channel: "email", email: linkEmail, otp: linkCode });
      return;
    }
    // Redirect if already authenticated
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data?.authenticated) {
          router.replace(data.wedding ? "/couple/dashboard" : "/couple/setup");
        }
      })
      .catch(() => {});
  }, [router, verify]);

  async function requestCode(override?: { phone: string; country: string }) {
    setError(null);
    setLoading(true);
    try {
      const payload =
        channel === "email" && !override
          ? { channel: "email", email }
          : {
              channel: "phone",
              phone: override?.phone ?? phone,
              country: override?.country ?? country,
            };
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.cooldownRemaining) setCooldown(data.cooldownRemaining);
        setError(data.error || "Could not send the code.");
        return;
      }
      setDevOtp(data.devOtp ?? null);
      setDevMagicLink(data.devMagicLink ?? null);
      setCooldown(data.cooldownSeconds ?? 30);
      setStep("otp");
    } catch {
      setError("Network error while sending the code. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    await verify(
      channel === "email"
        ? { channel: "email", email, otp }
        : { channel: "phone", phone, country, otp }
    );
  }

  async function handleTryDemo() {
    setChannel("phone");
    setCountry("IN");
    setPhone("9876543210");
    await requestCode({ phone: "9876543210", country: "IN" });
  }

  const identityLabel =
    channel === "email"
      ? email
      : phone.trim().startsWith("+")
        ? phone.trim()
        : `+${selectedCountry.dialCode} ${phone.trim()}`;

  return (
    <div className="invite-stage invite-scope flex min-h-screen flex-col px-4 py-6 sm:px-6">
      <div className="invite-stage-backdrop" aria-hidden />

      <div className="relative z-10 mx-auto w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#5A5348] transition hover:text-[#1A1714]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
      </div>

      <main className="relative z-10 mx-auto my-auto w-full max-w-md py-8">
        <div className="paper-panel rounded-[32px] p-6 sm:p-8">
          <div className="text-center">
            <span className="font-script text-4xl text-[#1A1714]">AreOne</span>
            <p className="invite-eyebrow mt-1 text-[#5A5348]">Couple Access</p>
            <div className="mx-auto mt-4 h-px w-16 bg-[#C9BBA3]/40" />
          </div>

          <h1 className="mt-5 text-center text-3xl font-normal text-[#1A1714] sm:text-4xl">
            {step === "identity" ? "Create or manage your page" : "Enter your 6-digit code"}
          </h1>
          <p className="mt-2 text-center text-sm leading-relaxed text-[#5A5348]">
            {step === "identity"
              ? "Sign in with your phone or email, wherever in the world you are. No passwords — and guests never have to log in."
              : `We sent a 6-digit code to ${identityLabel}.`}
          </p>

          {error && (
            <div className="mt-4 rounded-2xl border border-[#5C0A1E]/30 bg-[#5C0A1E]/5 px-4 py-3 text-sm font-medium text-[#5C0A1E]">
              {error}
            </div>
          )}

          {step === "identity" ? (
            <>
              {/* Phone / Email tabs */}
              <div
                className="mt-6 grid grid-cols-2 gap-1 rounded-2xl border border-[#E3D9C8] bg-[#FAF7F2] p-1"
                role="tablist"
                aria-label="Sign-in method"
              >
                {(
                  [
                    { id: "phone", label: "Phone", Icon: Phone },
                    { id: "email", label: "Email", Icon: Mail },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={channel === id}
                    onClick={() => {
                      setChannel(id);
                      setError(null);
                    }}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-sm font-semibold transition ${
                      channel === id
                        ? "bg-[#1A1714] text-white shadow-sm"
                        : "text-[#5A5348] hover:text-[#1A1714]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void requestCode();
                }}
                className="mt-4 space-y-4"
              >
                {channel === "phone" ? (
                  <div className="space-y-1.5">
                    <label htmlFor="couple-phone" className="block text-sm font-medium text-[#1A1714]">
                      Mobile number
                    </label>
                    <div className="flex items-stretch overflow-hidden rounded-2xl border border-[#E3D9C8] bg-[#FAF7F2] focus-within:border-[#1A1714] focus-within:ring-2 focus-within:ring-[#1A1714]/20">
                      <select
                        aria-label="Country"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="min-h-[52px] max-w-[132px] border-r border-[#E3D9C8] bg-[#FAF7F2] px-2 text-sm font-semibold text-[#1A1714] focus:outline-none"
                      >
                        {PHONE_COUNTRIES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.name} +{c.dialCode}
                          </option>
                        ))}
                      </select>
                      <input
                        id="couple-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={selectedCountry.example}
                        required
                        className="min-h-[52px] w-full px-3.5 text-base font-medium tabular-nums text-[#1A1714] placeholder:text-[#5A5348] focus:outline-none"
                      />
                    </div>
                    <p className="text-xs text-[#5A5348]">
                      Pick your country, or type the full number with its
                      country code (like +44 7123 456789).
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label htmlFor="couple-email" className="block text-sm font-medium text-[#1A1714]">
                      Email address
                    </label>
                    <input
                      id="couple-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="min-h-[52px] w-full rounded-2xl border border-[#E3D9C8] bg-[#FAF7F2] px-3.5 text-base font-medium text-[#1A1714] placeholder:text-[#5A5348] focus:border-[#1A1714] focus:outline-none focus:ring-2 focus:ring-[#1A1714]/20"
                    />
                    <p className="text-xs text-[#5A5348]">
                      We&apos;ll email a 6-digit code and a magic sign-in link.
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1A1714] px-5 text-base font-semibold text-white shadow-sm transition disabled:opacity-60"
                >
                  {channel === "email" ? <Mail className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
                  {loading ? "Sending code..." : channel === "email" ? "Email me a code" : "Send OTP"}
                </button>

                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#E3D9C8]" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-[#FAF7F2] px-3 text-[#5A5348]">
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
                  Explore Demo Couple (Priya &amp; Rohan)
                </button>
              </form>
            </>
          ) : (
            <form onSubmit={handleVerify} className="mt-6 space-y-4">
              {devOtp && (
                <div className="rounded-2xl border border-[#2F6B3A]/25 bg-[#E9F5EE] px-4 py-3 text-sm text-[#1E4D38]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#2F6B3A]">
                        Dev mode code preview
                      </p>
                      <p className="mt-0.5 font-mono text-lg font-bold tracking-widest">
                        {devOtp}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOtp(devOtp)}
                      className="rounded-xl bg-[#2F6B3A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#24553F]"
                    >
                      Fill code
                    </button>
                  </div>
                  {devMagicLink && (
                    <p className="mt-2 break-all text-xs">
                      Magic link (dev):{" "}
                      <a href={devMagicLink} className="font-medium underline">
                        {devMagicLink}
                      </a>
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="couple-otp" className="block text-sm font-medium text-[#1A1714]">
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
                  className="min-h-[54px] w-full rounded-2xl border border-[#E3D9C8] bg-[#FAF7F2] px-4 text-center font-mono text-2xl font-bold tracking-[0.35em] text-[#1A1714] placeholder:tracking-normal placeholder:text-[#C4B8AA] focus:border-[#1A1714] focus:outline-none focus:ring-2 focus:ring-[#1A1714]/20"
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1A1714] px-5 text-base font-semibold text-white shadow-sm transition disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                {loading ? "Verifying..." : "Verify & Continue"}
              </button>

              <div className="flex items-center justify-between pt-1 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setStep("identity");
                    setOtp("");
                    setError(null);
                  }}
                  className="font-medium text-[#5A5348] hover:text-[#1A1714]"
                >
                  {channel === "email" ? "Change email" : "Change number"}
                </button>

                <button
                  type="button"
                  disabled={cooldown > 0 || loading}
                  onClick={() => void requestCode()}
                  className="inline-flex items-center gap-1 font-medium text-[#1A1714] disabled:text-[#5A5348]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 flex items-center gap-2 border-t border-[#F0E9DE] pt-4 text-xs text-[#5A5348]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#2F6B3A]" />
            <span>
              We store only what&apos;s needed and you can permanently delete your page anytime.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
