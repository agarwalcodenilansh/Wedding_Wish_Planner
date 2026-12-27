import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  Gift,
} from "lucide-react";
import { getCouplePrimaryWedding, getSessionCouple } from "@/lib/auth";
import { DEMO_SLUG, ensureDemoSeeded } from "@/lib/seed";
import {
  PhotoCollage,
  type CollagePhoto,
} from "@/components/PhotoCollage";
import { CARD_TEMPLATES } from "@/lib/card-templates";
import { InvitationCardPreview } from "@/components/InvitationCardPreview";

export const dynamic = "force-dynamic";

const collagePhotos: CollagePhoto[] = [
  {
    src: "/images/collage/couple-close.jpg",
    alt: "The couple sharing a quiet moment in their wedding finery",
    width: 452,
    height: 678,
  },
  {
    src: "/images/collage/lakeside-kiss.jpg",
    alt: "A first kiss beneath the floral arch with the mountains behind",
    width: 479,
    height: 640,
  },
  {
    src: "/images/collage/ring-hands.jpg",
    alt: "Hands meeting during the ring exchange",
    width: 480,
    height: 269,
  },
  {
    src: "/images/collage/jaimala-red.jpg",
    alt: "The red dupatta moment during the varmala",
    width: 387,
    height: 516,
  },
  {
    src: "/images/collage/mandap-blessing.jpg",
    alt: "A blessing showered over the bride at the white mandap",
    width: 800,
    height: 1200,
  },
  {
    src: "/images/collage/flower-shower.jpg",
    alt: "Flower petals raining over the wedding mandap",
    width: 678,
    height: 452,
  },
  {
    src: "/images/collage/first-dance.jpg",
    alt: "First dance beneath the barn chandeliers",
    width: 480,
    height: 638,
  },
  {
    src: "/images/collage/street-laughter.jpg",
    alt: "The couple laughing through the street with a bouquet of pink flowers",
    width: 335,
    height: 597,
  },
  {
    src: "/images/collage/marigold-shower.jpg",
    alt: "Marigold petals falling around the couple",
    width: 679,
    height: 450,
  },
  {
    src: "/images/collage/aisle-procession.jpg",
    alt: "Bridesmaids leading the procession into the ceremony",
    width: 415,
    height: 739,
  },
  {
    src: "/images/collage/confetti-celebration.jpg",
    alt: "Family and friends celebrating under a shower of rose petals",
    width: 447,
    height: 447,
  },
];

export default async function HomePage() {
  await ensureDemoSeeded();
  const couple = await getSessionCouple();
  const existingWedding = couple ? await getCouplePrimaryWedding(couple.id) : null;

  const coupleCtaHref = couple
    ? existingWedding
      ? "/couple/dashboard"
      : "/couple/setup"
    : "/couple/login";

  const coupleCtaLabel = couple
    ? existingWedding
      ? "Open your dashboard"
      : "Continue setup"
    : "Your wedding space";

  const storySections = [
    {
      icon: CalendarDays,
      eyebrow: "The wedding planner",
      title: "Every beautiful celebration begins with thoughtful details.",
      body: "From the smallest arrangements to the biggest celebrations, bring everything together effortlessly. So you can spend less time planning and more time making memories.",
    },
    {
      icon: Camera,
      eyebrow: "Wedding memories",
      title: "A thousand moments. One story to remember.",
      body: "The laughter, the happy tears, the stolen glances and the dance floor memories. Let your loved ones share their favourite moments and create a collection you'll treasure long after the celebrations end.",
    },
    {
      icon: Gift,
      eyebrow: "Shagun & registry",
      title: "Because love is best celebrated together.",
      body: "Every blessing carries a little love. Give your family and friends a beautiful way to share their wishes and be part of the new journey you're beginning together.",
    },
  ];

  return (
    <div className="invite-stage invite-scope overflow-x-hidden pb-16">
      {/* Soft-focus monochrome wedding photograph */}
      <div className="photo-stage" aria-hidden>
        <div className="photo-stage-image" />
        <div className="photo-stage-scrim" />
      </div>

      {/* Muted grain + vignette over the photographic stage */}
      <div className="invite-stage-backdrop" aria-hidden />

      {/* Floating utility header — secondary actions only, no duplicate CTA */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <Link href="/" className="group inline-flex items-center gap-3">
          <span className="font-script text-2xl leading-none text-[#FAF7F0] sm:text-3xl">AreOne</span>
          <span className="hidden border-l border-[#FAF7F0]/25 pl-3 text-xs font-semibold tracking-[0.14em] text-[#EEE7DA] sm:inline">
            Shagun with meaning
          </span>
        </Link>

        <nav className="flex items-center gap-5">
          <Link
            href="/wedding-cards"
            className="inline-flex min-h-[44px] items-center text-xs font-semibold tracking-[0.12em] text-[#F6E7C1] transition hover:text-[#FAF7F0]"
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
            href={coupleCtaHref}
            className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold tracking-[0.12em] text-[#FAF7F0] underline decoration-[#B7A991]/70 underline-offset-4 transition hover:text-[#B7A991]"
          >
            {coupleCtaLabel}
            <ChevronRight className="h-4 w-4" />
          </Link>
        </nav>
      </header>

      <main className="relative z-10">
        {/* Hero copy over the dark stage */}
        <section className="mx-auto max-w-4xl px-5 pt-10 text-center sm:px-8 sm:pt-16">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#B7A991]">
            Every little detail, one beautiful beginning
          </p>

          <h1 className="mt-5 text-[1.75rem] font-normal leading-[1.1] text-[#FAF7F0] sm:text-5xl lg:text-[3.4rem]">
            More than a wedding,
            <br />
            <span className="italic text-[#B7A991]">a lifetime of memories begins here.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#EEE7DA]">
            From the first invitation to the last dance, bring everyone you love a little
            closer. Share your celebrations, collect memories, and make every wedding
            moment feel special — all in one place.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href={coupleCtaHref}
              className="btn-invite inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full px-6 text-xs font-semibold tracking-[0.12em] sm:w-auto sm:px-8"
            >
              {couple
                ? existingWedding
                  ? "Open your dashboard"
                  : "Continue setup"
                : "Begin your wedding story"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/w/${DEMO_SLUG}`}
              className="btn-ivory-ghost min-h-[52px] w-full px-6 text-xs font-semibold tracking-[0.12em] sm:w-auto sm:px-8"
            >
              See how love looks
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#EEE7DA]">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-[#B7A991]" /> Everyone is welcome
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-[#B7A991]" /> Love speaks every language
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-[#B7A991]" /> Every detail, thoughtfully planned
            </span>
          </div>
        </section>

        {/* Frameless monochrome photo gallery on the stage */}
        <section className="mx-auto mt-16 w-full max-w-6xl px-4 sm:mt-20 sm:px-6">
          <PhotoCollage photos={collagePhotos} />

          <p className="mt-6 text-center text-xs font-medium tracking-[0.08em] text-[#EEE7DA]/80">
            Touch or hover a photograph to see it in colour
          </p>
        </section>

        {/* Three frameless story sections — aligned editorial rail */}
        <section className="mx-auto mt-24 w-full max-w-5xl px-5 sm:mt-32 sm:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-[#FAF7F0]/15 pb-5">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#B7A991]">
              Everything, beautifully in one place
            </p>
            <p className="hidden text-xs tracking-[0.08em] text-[#EEE7DA]/60 sm:block">
              Planner · Memories · Shagun
            </p>
          </div>

          {storySections.map((section, index) => {
            const Icon = section.icon;
            return (
              <article
                key={section.eyebrow}
                className="grid gap-6 border-b border-[#FAF7F0]/15 py-12 md:grid-cols-12 md:gap-12 md:py-16"
              >
                <div className="md:col-span-4 md:pt-1">
                  <div className="flex items-center gap-4">
                    <span className="font-editorial text-[2.6rem] italic leading-none text-[#B7A991]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="h-10 w-px bg-[#FAF7F0]/15" />
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#B7A991]/35 text-[#B7A991]">
                      <Icon className="h-5 w-5" strokeWidth={1.6} />
                    </span>
                  </div>
                  <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#EEE7DA]/70">
                    {section.eyebrow}
                  </p>
                </div>

                <div className="md:col-span-8">
                  <h2 className="max-w-2xl text-[1.85rem] leading-[1.15] text-[#FAF7F0] sm:text-[2.4rem]">
                    {section.title}
                  </h2>
                  <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#EEE7DA]/90">
                    {section.body}
                  </p>
                </div>
              </article>
            );
          })}
        </section>

        {/* Invitation cards teaser */}
        <section className="mx-auto mt-24 w-full max-w-6xl px-5 sm:mt-32 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A227]">
                ॥ शुभ विवाह ॥ · Invitation Cards
              </p>
              <h2 className="mt-4 max-w-2xl text-3xl leading-tight text-[#FAF7F0] sm:text-5xl">
                Har function ka apna card —{" "}
                <span className="italic text-[#F6E7C1]">preview bilkul free.</span>
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#EEE7DA]/90">
                Haldi, mehndi, sangeet, shaadi, reception, walima — design chunein
                aur wahi card guests ke liye live wedding page ban jaata hai, RSVP
                aur shagun ke saath juda hua.
              </p>
            </div>
            <Link
              href="/wedding-cards"
              className="btn-invite inline-flex min-h-[52px] items-center gap-2 rounded-full px-7 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Saare designs dekho
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {CARD_TEMPLATES.filter((t) =>
              ["haldi-marigold", "mehndi-charpai", "sangeet-dancefloor", "shaadi-pheras"].includes(t.id)
            ).map((t) => (
              <Link
                key={t.id}
                href="/wedding-cards"
                className="group overflow-hidden rounded-[22px] border border-[#FAF7F0]/15 bg-[#1E1B18] transition hover:border-[#C9A227]/70"
              >
                <InvitationCardPreview
                  template={t}
                  partner1Name="Aarav"
                  partner2Name="Diya"
                  dateLabel="14/02/2027"
                />
                <span className="flex items-center justify-between px-4 py-3">
                  <span>
                    <span className="block text-sm font-semibold text-[#FAF7F0]">
                      {t.name}
                    </span>
                    <span className="block text-xs text-[#EEE7DA]/55">{t.tagline}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#C9A227] transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Final call to action */}
        <section className="mx-auto mt-24 max-w-3xl px-5 text-center sm:mt-32 sm:px-8">
          <div className="mx-auto h-px w-12 bg-[#B7A991]/60" />
          <h2 className="mt-10 text-3xl font-normal leading-tight text-[#FAF7F0] sm:text-5xl">
            Your forever deserves a
            <br />
            <span className="italic text-[#B7A991]">beautiful beginning.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#EEE7DA]">
            Bring your favourite people together, celebrate every little moment and create
            memories that will stay with you for a lifetime.
          </p>
          <Link
            href={coupleCtaHref}
            className="btn-invite mt-8 inline-flex min-h-[52px] items-center gap-2 rounded-full px-8 text-xs font-semibold tracking-[0.12em]"
          >
            Let&apos;s create your wedding story
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </main>

      {/* Signature footer on the dark stage */}
      <footer className="relative z-10 mx-auto mt-16 max-w-5xl px-5 text-center sm:px-8">
        <div className="mx-auto h-px w-24 bg-[#FAF7F0]/20" />
        <p className="font-script mt-6 text-4xl text-[#FAF7F0]">AreOne</p>
        <p className="mt-1.5 text-xs font-semibold tracking-[0.14em] text-[#B7A991]">
          Shagun with meaning
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#EEE7DA]">
          Designed with warm intention for couples and families. Every gift reaches the
          couple directly via UPI — no holding, no transaction fees.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-x-7 gap-y-2 text-xs font-semibold tracking-[0.1em] text-[#EEE7DA]">
          <Link href="/wedding-cards" className="transition hover:text-[#FAF7F0]">
            Invitation Cards
          </Link>
          <span className="text-[#B7A991]">·</span>
          <Link href={`/w/${DEMO_SLUG}`} className="transition hover:text-[#FAF7F0]">
            Explore a wedding
          </Link>
          <span className="text-[#B7A991]">·</span>
          <Link href="/couple/login" className="transition hover:text-[#FAF7F0]">
            Your wedding space
          </Link>
        </div>
      </footer>
    </div>
  );
}
