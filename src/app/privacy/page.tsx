import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy — AreOne | Gifts with meaning",
  description:
    "How AreOne looks after your and your guests' data — in plain words.",
};

const SECTIONS = [
  {
    title: "What we keep",
    body: "The couple's phone number or email address (for login), wedding details (names, dates, celebrations, venue), the guest list the couple enters (names, phone numbers, side, food preferences, travel details), guest RSVP answers, and gift goals. A guest's personal invite link exists only for that guest's RSVP.",
  },
  {
    title: "We never hold gift money",
    body: "Gifts travel directly from the guest to the couple — UPI app to UPI ID, payment link, or bank transfer. AreOne never receives money into its own account, so we never ask for or store your bank or card details.",
  },
  {
    title: "Who sees what",
    body: "Guest lists and RSVPs are visible only to the couple (and a planner they choose, if any). The wedding page shows only what the couple chooses to show — names and amounts follow the couple's privacy toggles. Each side's information can be kept separate.",
  },
  {
    title: "WhatsApp reminders",
    body: "Reminders go only to guests who explicitly opt in. We do not spam, and we never give guest numbers to third parties for marketing.",
  },
  {
    title: "We do not sell data",
    body: "We do not sell your or your guests' personal data. Data is used only to run the AreOne service.",
  },
  {
    title: "Removing your data",
    body: "Couples can remove their wedding page from the dashboard. For any removal request or question, reach us on Instagram — @__are__one__. We are in a pilot phase, so replies may take a little time.",
  },
  {
    title: "Changes",
    body: "As AreOne grows, this page will be updated. For any major change, we will tell couples first. Hindi summary: aapka data hum bechte nahi, shagun ka paisa hum rakhte nahi, aur guest list sirf couple ko dikhti hai.",
  },
];

export default function PrivacyPage() {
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
        <h1 className="text-4xl leading-tight text-[#1A1714] sm:text-5xl">Privacy, in plain words</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5A5348]">
          This page explains how AreOne looks after your and your guests&rsquo; information. No hidden meanings — what is written is what it is.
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
          Questions? Talk to us on{" "}
          <a
            href="https://www.instagram.com/__are__one__/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#5C0A1E] underline decoration-[#C9A227] underline-offset-4"
          >
            Instagram
          </a>
          . <Link href="/terms" className="font-semibold text-[#5C0A1E] underline decoration-[#C9A227] underline-offset-4">See also the Terms</Link>.
        </p>
      </main>
    </div>
  );
}
