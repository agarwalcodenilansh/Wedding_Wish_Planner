import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy — AreOne | Shagun with meaning",
  description:
    "AreOne aapka aur aapke guests ka data kaise sambhalta hai — saaf shabdon me.",
};

const SECTIONS = [
  {
    title: "Hum kya jaankari rakhte hain",
    body: "Couple ka phone number (login ke liye), shaadi ki details (naam, taareekh, functions, venue), guest list jo couple khud daalta hai (naam, phone, side, khana pasand, travel details), guests ke RSVP jawab, aur shagun goals. Guest ka personal invite link usi guest ke RSVP ke liye hota hai.",
  },
  {
    title: "Shagun ka paisa hum nahi rakhte",
    body: "Shagun guest ke UPI app se seedha couple ke UPI ID par jaata hai. AreOne paisa kabhi apne account me nahi leta, isliye hum aapke bank ya card details bhi nahi maangte aur nahi rakhte.",
  },
  {
    title: "Kisko kya dikhta hai",
    body: "Guest list aur RSVP sirf couple (aur unke chune hue planner, agar ho) ko dikhta hai. Wedding page par wahi dikhta hai jo couple dikhana chahe — jaise naam ya rakam dikhana couple ke toggle par nirbhar hai. Ladkiwale aur ladkewale ki jaankari alag rakhi ja sakti hai.",
  },
  {
    title: "WhatsApp reminders",
    body: "Reminder sirf un guests ko bheja jaata hai jo khud iske liye haan bolte hain (opt-in). Hum spam nahi bhejte aur guest ka number kisi teesri party ko marketing ke liye nahi dete.",
  },
  {
    title: "Data bechna",
    body: "Hum aapka ya aapke guests ka personal data bechte nahi hain. Data sirf AreOne service chalane ke liye istemal hota hai.",
  },
  {
    title: "Data hatwana",
    body: "Couple apne dashboard se wedding page hata sakta hai. Koi jaankari hatwani ho ya sawaal ho to Instagram par sampark karein — @__are__one__. Hum pilot phase me hain, isliye jawab me thoda samay lag sakta hai.",
  },
  {
    title: "Badlaav",
    body: "Jaise-jaise AreOne badhega, ye page update hoga. Bada badlaav hoga to hum couples ko pehle batayenge.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="invite-scope min-h-screen bg-[#FFF9EE] text-[#3A2A22]">
      <header className="border-b border-[#C9A227]/30 bg-[#420615]">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="font-script text-3xl leading-none text-[#F6E7C1]">AreOne</span>
            <span className="hidden border-l border-[#F6E7C1]/30 pl-3 text-[11px] font-semibold tracking-[0.14em] text-[#EEE7DA] sm:inline">
              Shagun with meaning
            </span>
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold tracking-[0.1em] text-[#EEE7DA] hover:text-[#F6E7C1]"
          >
            ← Home
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl px-5 py-14 sm:px-8">
        <h1 className="text-4xl leading-tight text-[#5C0A1E] sm:text-5xl">Privacy, saaf shabdon me</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#6B5A4E]">
          Ye page batata hai ki AreOne aapki aur aapke guests ki jaankari kaise
          sambhalta hai. Koi chhupa hua matlab nahi — jo likha hai, wahi hai.
        </p>
        <div className="mt-12 space-y-10">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="text-2xl text-[#5C0A1E]">{section.title}</h2>
              <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-[#6B5A4E]">
                {section.body}
              </p>
            </section>
          ))}
        </div>
        <p className="mt-14 border-t border-[#C9A227]/40 pt-6 text-sm text-[#6B5A4E]">
          Sawaal ho to{" "}
          <a
            href="https://www.instagram.com/__are__one__/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#5C0A1E] underline decoration-[#C9A227] underline-offset-4"
          >
            Instagram par baat karein
          </a>
          . <Link href="/terms" className="font-semibold text-[#5C0A1E] underline decoration-[#C9A227] underline-offset-4">Terms bhi dekhein</Link>.
        </p>
      </main>
    </div>
  );
}
