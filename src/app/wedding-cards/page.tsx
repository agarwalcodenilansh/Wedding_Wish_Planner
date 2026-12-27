import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  Gift,
  Languages,
  MousePointerClick,
} from "lucide-react";
import { DEMO_SLUG } from "@/lib/seed";
import { CardGalleryClient } from "@/components/CardGalleryClient";

export const metadata: Metadata = {
  title: "Wedding Invitation Cards — AreOne | Shagun with meaning",
  description:
    "Haldi, mehndi, sangeet, shaadi, reception aur walima ke liye khoobsurat digital invitation cards. Preview free, bina signup. Card ke saath per-function RSVP aur shagun bhi juda hai.",
  openGraph: {
    title: "Wedding Invitation Cards — AreOne",
    description:
      "Har function ke liye apna card — live preview free, RSVP aur shagun ke saath juda hua.",
    images: [{ url: "/templates/shaadi-pheras.webp", width: 900, height: 1200 }],
  },
};

const SELLING_POINTS = [
  {
    icon: MousePointerClick,
    title: "Card sirf tasveer nahi, live hai",
    body: "Guest card kholta hai to seedha aapke wedding page par pahunchta hai — saare karyakram, jagah, samay, sab kuch ek hi link par. Design badlo, link wahi rehta hai.",
  },
  {
    icon: CalendarCheck2,
    title: "Har function ka alag RSVP",
    body: "Haldi me kaun aa raha hai, sangeet me kitne log — har karyakram ka jawab alag milta hai, bina OTP, bina app. Dadi ji ke liye bhi aasan.",
  },
  {
    icon: Gift,
    title: "Shagun, bina duplicate gift ke",
    body: "Card ke saath aapke sapne jude hain — honeymoon, pehla ghar. Shagun seedha aapke UPI par jaata hai; AreOne paisa chhoota bhi nahi.",
  },
  {
    icon: Languages,
    title: "Hindi-first, dil se",
    body: "Guest page Hindi aur English dono me — pehle din se. Parivaar ke bade-buzurg bhi bina kisi ki madad ke RSVP kar sakte hain.",
  },
];

export default function WeddingCardsPage() {
  return (
    <div className="invite-stage invite-scope min-h-screen overflow-x-hidden pb-16">
      <div
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -5%, rgba(92,10,30,.75), transparent 65%), radial-gradient(ellipse 60% 40% at 90% 110%, rgba(201,162,39,.14), transparent 60%)",
        }}
      />
      <div className="invite-stage-backdrop" aria-hidden />

      <header className="relative z-20 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-3">
          <span className="font-script text-2xl leading-none text-[#FAF7F0] sm:text-3xl">
            AreOne
          </span>
          <span className="hidden border-l border-[#FAF7F0]/25 pl-3 text-xs font-semibold tracking-[0.14em] text-[#EEE7DA] sm:inline">
            Shagun with meaning
          </span>
        </Link>
        <nav className="flex items-center gap-5">
          <Link
            href="/wedding-cards"
            aria-current="page"
            className="inline-flex min-h-[44px] items-center text-xs font-semibold tracking-[0.12em] text-[#F6E7C1] underline decoration-[#C9A227]/70 underline-offset-4"
          >
            Invitation Cards
          </Link>
          <Link
            href={`/w/${DEMO_SLUG}`}
            className="hidden min-h-[44px] items-center text-xs font-semibold tracking-[0.12em] text-[#EEE7DA] transition hover:text-[#FAF7F0] sm:inline-flex"
          >
            Explore a wedding
          </Link>
          <Link
            href="/couple/login"
            className="btn-invite inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 text-xs font-semibold tracking-[0.12em]"
          >
            Apni shaadi banao
            <ArrowRight className="h-4 w-4" />
          </Link>
        </nav>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8">
        <section className="mx-auto max-w-3xl pt-10 text-center sm:pt-14">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A227]">
            ॥ शुभ विवाह ॥ · Invitation Cards
          </p>
          <h1 className="mt-5 text-4xl leading-[1.12] text-[#FAF7F0] sm:text-6xl">
            Har function ka apna card,
            <br />
            <span className="italic text-[#F6E7C1]">har card ke peeche poori shaadi.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#EEE7DA]">
            Haldi ki peeli subah se walima ki shahi raat tak — design chunein,
            naam-taareekh dekhein, aur wahi card guests ke liye live wedding page
            ban jaata hai. Preview bilkul free hai, signup ki bhi zaroorat nahi.
          </p>
        </section>

        <section className="mt-12 sm:mt-16" aria-label="Invitation card designs">
          <CardGalleryClient demoSlug={DEMO_SLUG} />
        </section>

        <section className="mx-auto mt-24 max-w-5xl sm:mt-32">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A227]">
            AreOne card kyun?
          </p>
          <h2 className="mt-4 text-center text-3xl leading-tight text-[#FAF7F0] sm:text-5xl">
            Tasveer bhejna aasan hai.
            <br />
            <span className="italic text-[#F6E7C1]">Mehmaan ko sambhalna, woh kaam hai.</span>
          </h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-[28px] border border-[#FAF7F0]/15 bg-[#FAF7F0]/15 sm:grid-cols-2">
            {SELLING_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <article key={point.title} className="bg-[#221C18] p-7 sm:p-9">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C9A227]/50 bg-[#5C0A1E] text-[#F6E7C1]">
                    <Icon className="h-5 w-5" strokeWidth={1.7} />
                  </span>
                  <h3 className="mt-5 text-2xl text-[#FAF7F0]">{point.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#EEE7DA]/80">
                    {point.body}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mx-auto mt-24 max-w-3xl text-center sm:mt-32">
          <div className="mx-auto h-px w-12 bg-[#C9A227]/70" />
          <h2 className="mt-10 text-3xl leading-tight text-[#FAF7F0] sm:text-5xl">
            Pehla card aaj hi
            <br />
            <span className="italic text-[#F6E7C1]">live kar dein.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#EEE7DA]">
            Do minute me apna wedding page banaiye, design chunein, aur link
            parivaar ke WhatsApp group me bhej dein.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/couple/login"
              className="btn-invite inline-flex min-h-[52px] items-center gap-2 rounded-full px-8 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Apni shaadi banao
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/w/${DEMO_SLUG}`}
              className="btn-ivory-ghost min-h-[52px] px-8 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Live demo dekho
            </Link>
          </div>
        </section>
      </main>

      <footer className="relative z-10 mx-auto mt-20 max-w-5xl px-5 text-center sm:px-8">
        <div className="mx-auto h-px w-24 bg-[#FAF7F0]/20" />
        <p className="font-script mt-6 text-4xl text-[#FAF7F0]">AreOne</p>
        <p className="mt-1.5 text-xs font-semibold tracking-[0.14em] text-[#C9A227]">
          Shagun with meaning
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-x-7 gap-y-2 text-xs font-semibold tracking-[0.1em] text-[#EEE7DA]">
          <Link href="/" className="transition hover:text-[#FAF7F0]">
            Home
          </Link>
          <span className="text-[#C9A227]">·</span>
          <Link href="/wedding-cards" className="transition hover:text-[#FAF7F0]">
            Invitation Cards
          </Link>
          <span className="text-[#C9A227]">·</span>
          <Link href={`/w/${DEMO_SLUG}`} className="transition hover:text-[#FAF7F0]">
            Explore a wedding
          </Link>
          <span className="text-[#C9A227]">·</span>
          <Link href="/couple/login" className="transition hover:text-[#FAF7F0]">
            Your wedding space
          </Link>
        </div>
      </footer>
    </div>
  );
}
