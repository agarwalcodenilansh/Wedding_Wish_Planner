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
  title: "Wedding Invitation Cards — AreOne | Gifts with meaning",
  description:
    "Digital invitation cards for every celebration — editorial black-and-white, garden floral, black-tie, beach, haldi, mehndi, sangeet, shaadi, reception and walima. Free preview, no signup, with per-function RSVP and gifting built in.",
  openGraph: {
    title: "Wedding Invitation Cards — AreOne",
    description:
      "A card for every celebration — free live preview, with RSVP and gifting built in.",
    images: [{ url: "/templates/shaadi-pheras.webp", width: 900, height: 1200 }],
  },
};

const SELLING_POINTS = [
  {
    icon: MousePointerClick,
    title: "Not just a picture — it is live",
    body: "Guests open the card and land on your wedding page — every event, venue and time on one link. Change the design any time; the link stays the same.",
  },
  {
    icon: CalendarCheck2,
    title: "RSVP for every event",
    body: "Who is coming to the haldi, how many to the sangeet — a separate answer for every celebration, with no app and no login for guests.",
  },
  {
    icon: Gift,
    title: "Gifts without duplicates",
    body: "Your goals travel with the card — the honeymoon, the first home. Gifts go directly to you; AreOne never touches the money.",
  },
  {
    icon: Languages,
    title: "English and Hindi, equally at home",
    body: "The guest page speaks English and Hindi, with large, elder-readable buttons — grandparents can RSVP without anyone\u2019s help.",
  },
];

export default function WeddingCardsPage() {
  return (
    <div className="invite-stage invite-scope min-h-screen overflow-x-hidden pb-16">
      <div className="invite-stage-backdrop" aria-hidden />

      <header className="relative z-20 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-3">
          <span className="font-script text-2xl leading-none text-[#1A1714] sm:text-3xl">
            AreOne
          </span>
          <span className="hidden border-l border-[#1A1714]/25 pl-3 text-xs font-semibold tracking-[0.14em] text-[#5A5348] sm:inline">
            Gifts with meaning
          </span>
        </Link>
        <nav className="flex items-center gap-5">
          <Link
            href="/wedding-cards"
            aria-current="page"
            className="inline-flex min-h-[44px] items-center text-xs font-semibold tracking-[0.12em] text-[#1A1714] underline decoration-[#C9A227] underline-offset-4"
          >
            Invitation Cards
          </Link>
          <Link
            href={`/w/${DEMO_SLUG}`}
            className="hidden min-h-[44px] items-center text-xs font-semibold tracking-[0.12em] text-[#5A5348] transition hover:text-[#1A1714] sm:inline-flex"
          >
            Explore a wedding
          </Link>
          <Link
            href="/couple/login"
            className="btn-invite inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 text-xs font-semibold tracking-[0.12em]"
          >
            Start your wedding
            <ArrowRight className="h-4 w-4" />
          </Link>
        </nav>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8">
        <section className="mx-auto max-w-3xl pt-10 text-center sm:pt-14">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6D1F]">
            ॥ शुभ विवाह ॥ · Invitation Cards
          </p>
          <h1 className="mt-5 text-4xl leading-[1.12] text-[#1A1714] sm:text-6xl">
            A card for every celebration,
            <br />
            <span className="italic text-[#5C0A1E]">the whole wedding behind it.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#5A5348]">
            From a marigold haldi morning to a black-tie evening — pick a design,
            see your names and date on it, and that card becomes the live
            wedding page your guests open. Preview is free, no signup needed.
          </p>
        </section>

        <section className="mt-12 sm:mt-16" aria-label="Invitation card designs">
          <CardGalleryClient demoSlug={DEMO_SLUG} />
        </section>

        <section className="mx-auto mt-24 max-w-5xl sm:mt-32">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6D1F]">
            Why an AreOne card?
          </p>
          <h2 className="mt-4 text-center text-3xl leading-tight text-[#1A1714] sm:text-5xl">
            Sending a picture is easy.
            <br />
            <span className="italic text-[#5C0A1E]">Looking after guests is the work.</span>
          </h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-[28px] border border-[#1A1714]/15 bg-[#E7DECF] sm:grid-cols-2">
            {SELLING_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <article key={point.title} className="bg-white p-7 sm:p-9">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C9A227]/50 bg-[#1A1714] text-[#FAF7F2]">
                    <Icon className="h-5 w-5" strokeWidth={1.7} />
                  </span>
                  <h3 className="mt-5 text-2xl text-[#1A1714]">{point.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5A5348]">
                    {point.body}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mx-auto mt-24 max-w-3xl text-center sm:mt-32">
          <div className="mx-auto h-px w-12 bg-[#C9A227]/70" />
          <h2 className="mt-10 text-3xl leading-tight text-[#1A1714] sm:text-5xl">
            Make your first card
            <br />
            <span className="italic text-[#5C0A1E]">live today.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#5A5348]">
            Create your wedding page in two minutes, choose a design, and send
            the link to family — wherever in the world they are.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/couple/login"
              className="btn-invite inline-flex min-h-[52px] items-center gap-2 rounded-full px-8 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Start your wedding
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/w/${DEMO_SLUG}`}
              className="btn-ivory-ghost min-h-[52px] px-8 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              See the live demo
            </Link>
          </div>
        </section>
      </main>

      <footer className="relative z-10 mx-auto mt-20 max-w-5xl px-5 text-center sm:px-8">
        <div className="mx-auto h-px w-24 bg-[#E7DECF]" />
        <p className="font-script mt-6 text-4xl text-[#1A1714]">AreOne</p>
        <p className="mt-1.5 text-xs font-semibold tracking-[0.14em] text-[#8A6D1F]">
          Gifts with meaning
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-x-7 gap-y-2 text-xs font-semibold tracking-[0.1em] text-[#5A5348]">
          <Link href="/" className="transition hover:text-[#1A1714]">
            Home
          </Link>
          <span className="text-[#8A6D1F]">·</span>
          <Link href="/wedding-cards" className="transition hover:text-[#1A1714]">
            Invitation Cards
          </Link>
          <span className="text-[#8A6D1F]">·</span>
          <Link href={`/w/${DEMO_SLUG}`} className="transition hover:text-[#1A1714]">
            Explore a wedding
          </Link>
          <span className="text-[#8A6D1F]">·</span>
          <Link href="/couple/login" className="transition hover:text-[#1A1714]">
            Your wedding space
          </Link>
        </div>
      </footer>
    </div>
  );
}
