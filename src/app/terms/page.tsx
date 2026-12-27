import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms — AreOne | Shagun with meaning",
  description: "AreOne istemal karne ki shartein — saaf aur seedhi bhasha me.",
};

const SECTIONS = [
  {
    title: "AreOne kya hai",
    body: "AreOne couples aur wedding planners ko guest list, per-function RSVP, invitation cards aur shagun goals sambhalne ka tool deta hai. Abhi hum pilot phase me hain — features badal sakte hain aur kabhi-kabhi rukawat aa sakti hai. Hum har pilot wedding ko dhyaan se sambhalte hain, lekin service 'jaisi hai' waisi hi di jaati hai.",
  },
  {
    title: "Shagun aur paisa",
    body: "Shagun guest se seedha couple ke UPI ID par jaata hai. AreOne paisa nahi rakhta, 0% cut leta hai, aur kisi payment ka party nahi hai. Galat UPI ID daalne par gaya paisa hum wapas nahi la sakte — isliye UPI ID dhyaan se check karein (setup me ₹1 test ka option isiliye hai).",
  },
  {
    title: "Aapki zimmedari",
    body: "Guest list me wahi log daalein jinhe aap sach me bulana chahte hain, aur unki jaankari unki marzi se istemal karein. Kisi ko bina marzi baar-baar message bhejna (spam) mana hai. Apna login aur guest links surakshit rakhein — jiske paas link hai, woh RSVP badal sakta hai.",
  },
  {
    title: "Pricing",
    body: "Pilot phase me final pricing ghoshit nahi hui hai. Jab pricing aayegi, woh per-wedding hogi aur pehle se saaf batayi jayegi — bina bataye koi charge nahi lagega. Shagun par 0% cut ka vaada pricing se alag, hamesha ke liye hai.",
  },
  {
    title: "Content",
    body: "Aapki photos, naam aur shaadi ki details aapki hain. AreOne ke card designs aur brand humare hain — unhe apni shaadi ke liye istemal karein, bechne ya dobara baantne ke liye nahi.",
  },
  {
    title: "Service band ya badlaav",
    body: "Agar kabhi service band karni pade ya bada badlaav aaye, hum couples ko pehle se batayenge taaki woh apni jaankari nikaal sakein. Galat istemal par hum kisi wedding page ko hata sakte hain.",
  },
  {
    title: "Sampark",
    body: "Koi sawaal ya shikayat ho to Instagram par sampark karein — @__are__one__. Hum Bharat se chalne wala chhota pilot product hain; jawab me thoda samay lag sakta hai, lekin jawab milega.",
  },
];

export default function TermsPage() {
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
        <h1 className="text-4xl leading-tight text-[#5C0A1E] sm:text-5xl">Terms, seedhi bhasha me</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#6B5A4E]">
          AreOne istemal karne ki shartein — bina vakil wali bhasha ke.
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
          <Link href="/privacy" className="font-semibold text-[#5C0A1E] underline decoration-[#C9A227] underline-offset-4">Privacy page bhi dekhein</Link>.
        </p>
      </main>
    </div>
  );
}
