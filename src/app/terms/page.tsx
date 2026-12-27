import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms — AreOne | Gifts with meaning",
  description: "The terms for using AreOne — in clear, plain language.",
};

const SECTIONS = [
  {
    title: "What AreOne is",
    body: "AreOne gives couples and wedding planners a tool for guest lists, per-celebration RSVP, invitation cards and gift goals. We are in a pilot phase — features may change and occasional interruptions are possible. We look after every pilot wedding carefully, but the service is provided as-is.",
  },
  {
    title: "Gifts and money",
    body: "Gifts go from the guest directly to the couple — by UPI, payment link or bank transfer, whichever the couple set up. AreOne holds no money, takes a 0% cut, and is not a party to any payment. Money sent to wrongly entered payment details cannot be recovered by us — please check them carefully (that is why setup offers a ₹1 UPI test).",
  },
  {
    title: "Your responsibilities",
    body: "Add only people you genuinely wish to invite, and use their details with their consent. Messaging anyone repeatedly without consent (spam) is not allowed. Keep your login and guest links safe — whoever holds a link can change that RSVP.",
  },
  {
    title: "Pricing",
    body: "Final pricing is not announced during the pilot. When pricing arrives it will be per-wedding and stated clearly in advance — no charge without notice. The 0% cut on gifts is separate from pricing, and permanent.",
  },
  {
    title: "Content",
    body: "Your photos, names and wedding details are yours. AreOne's card designs and brand are ours — use them for your wedding, not for resale or redistribution.",
  },
  {
    title: "Service changes",
    body: "If the service ever has to close or change substantially, we will tell couples in advance so they can export their information. We may remove a wedding page for misuse.",
  },
  {
    title: "Contact",
    body: "Questions or complaints: reach us on Instagram — @__are__one__. We are a small pilot product built from India; replies may take a little time, but you will get one. Hindi summary: shagun seedha couple ko jaata hai, 0% cut pakka hai, aur pricing pehle batakar hi aayegi.",
  },
];

export default function TermsPage() {
  return (
    <div className="invite-scope min-h-screen bg-[#FAF7F2] text-[#1A1714]">
      <header className="border-b border-[#E3D9C8] bg-[#FAF7F2]">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="font-script text-3xl leading-none text-[#1A1714]">AreOne</span>
            <span className="hidden border-l border-[#E3D9C8] pl-3 text-xs font-semibold tracking-[0.14em] text-[#5A5348] sm:inline">
              Gifts with meaning
            </span>
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold tracking-[0.1em] text-[#5A5348] hover:text-[#5C0A1E]"
          >
            ← Home
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl px-5 py-14 sm:px-8">
        <h1 className="text-4xl leading-tight text-[#1A1714] sm:text-5xl">Terms, in plain language</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5A5348]">
          The terms for using AreOne — without lawyer language.
        </p>
        <div className="mt-12 space-y-10">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="text-2xl text-[#1A1714]">{section.title}</h2>
              <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-[#5A5348]">
                {section.body}
              </p>
            </section>
          ))}
        </div>
        <p className="mt-14 border-t border-[#C9A227]/40 pt-6 text-sm text-[#5A5348]">
          <Link href="/privacy" className="font-semibold text-[#5C0A1E] underline decoration-[#C9A227] underline-offset-4">See also the Privacy page</Link>.
        </p>
      </main>
    </div>
  );
}
