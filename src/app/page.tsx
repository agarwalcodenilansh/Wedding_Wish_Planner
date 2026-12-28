import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  CalendarCheck2,
  Camera,
  Car,
  Check,
  Gift,
  Heart,
  IndianRupee,
  Languages,
  Mail,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { getCouplePrimaryWedding, getSessionCouple } from "@/lib/auth";
import { DEMO_SLUG, ensureDemoSeeded } from "@/lib/seed";
import { CARD_TEMPLATES } from "@/lib/card-templates";
import { HOME_COPY, type HomeCopy } from "@/lib/home-copy";
import type { SupportedLang } from "@/lib/i18n";
import { InvitationCardPreview } from "@/components/InvitationCardPreview";
import { PhotoCollage, type CollagePhoto } from "@/components/PhotoCollage";
import { PhotoMarquee, Reveal, ScrollCard } from "@/components/home/HomeAnimations";

const collagePhotos: CollagePhoto[] = [
  { src: "/images/collage/couple-close.jpg", alt: "The couple sharing a quiet moment in their wedding finery", width: 452, height: 678 },
  { src: "/images/collage/lakeside-kiss.jpg", alt: "A first kiss beneath the floral arch with the mountains behind", width: 479, height: 640 },
  { src: "/images/collage/ring-hands.jpg", alt: "Hands meeting during the ring exchange", width: 480, height: 269 },
  { src: "/images/collage/jaimala-red.jpg", alt: "The red dupatta moment during the varmala", width: 387, height: 516 },
  { src: "/images/collage/mandap-blessing.jpg", alt: "A blessing showered over the bride at the white mandap", width: 800, height: 1200 },
  { src: "/images/collage/flower-shower.jpg", alt: "Flower petals raining over the wedding mandap", width: 678, height: 452 },
  { src: "/images/collage/first-dance.jpg", alt: "First dance beneath the barn chandeliers", width: 480, height: 638 },
  { src: "/images/collage/street-laughter.jpg", alt: "The couple laughing through the street with a bouquet of pink flowers", width: 335, height: 597 },
  { src: "/images/collage/marigold-shower.jpg", alt: "Marigold petals falling around the couple", width: 679, height: 450 },
  { src: "/images/collage/aisle-procession.jpg", alt: "Bridesmaids leading the procession into the ceremony", width: 415, height: 739 },
  { src: "/images/collage/confetti-celebration.jpg", alt: "Family and friends celebrating under a shower of rose petals", width: 447, height: 447 },
];

export const dynamic = "force-dynamic";

const FEATURE_ICONS = [
  CalendarCheck2,
  Users,
  BellRing,
  Mail,
  Gift,
  Languages,
  ShieldCheck,
  Camera,
];

/** Curated teaser: global anchors first, heritage alongside. */
const TEASER_IDS = [
  "minimal-bw-editorial",
  "shaadi-pheras",
  "garden-floral",
  "black-tie",
  "haldi-marigold",
  "beach-destination",
  "walima-burgundy",
  "minimal-ivory-gold",
];

function WhatsAppMock({ copy }: { copy: HomeCopy }) {
  const m = copy.mock;
  return (
    <div className="relative mx-auto w-full max-w-[360px]">
      <div className="overflow-hidden rounded-[36px] border border-[#E3D9C8] bg-[#0B141A] shadow-[0_40px_80px_-32px_rgba(26,23,20,0.55)]">
        <div className="flex items-center gap-3 bg-[#1F2C34] px-4 py-3">
          <span className="font-script flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7F2] text-lg text-[#1A1714]">
            A
          </span>
          <span>
            <span className="block text-sm font-semibold text-white">{m.groupName}</span>
            <span className="block text-xs text-white/70">AreOne invitation</span>
          </span>
        </div>
        <div className="space-y-2.5 bg-[#0B141A] px-3.5 py-4 [background-image:radial-gradient(rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:14px_14px]">
          <div className="max-w-[86%] rounded-2xl rounded-tl-md bg-[#1F2C34] p-2 text-white shadow">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/templates/garden-floral.webp"
              alt="Garden floral invitation card"
              className="aspect-[3/2] w-full rounded-xl object-cover object-top"
            />
            <p className="px-1.5 pb-1 pt-2 text-[13px] leading-snug">{m.invite}</p>
          </div>
          <div className="ml-auto max-w-[86%] rounded-2xl rounded-tr-md bg-[#005C4B] px-3.5 py-2.5 text-[13px] text-white shadow">
            <p className="font-semibold">{m.reply}</p>
            <p className="mt-1.5 flex flex-wrap gap-1.5">
              {["Haldi ✓", "Sangeet ✓", "Shaadi ✓", "Reception ✓"].map((chip) => (
                <span key={chip} className="rounded-full bg-white/15 px-2 py-0.5 text-xs font-medium">
                  {chip}
                </span>
              ))}
            </p>
            <p className="mt-1.5 text-white/85">{m.replyMeta}</p>
          </div>
          <div className="max-w-[86%] rounded-2xl rounded-tl-md bg-[#1F2C34] px-3.5 py-2.5 text-[13px] leading-snug text-white shadow">
            {m.reminder}
          </div>
        </div>
      </div>

      {/* Headcount preview card */}
      <div className="relative z-10 mx-auto -mt-7 w-[260px] max-w-[86%] rounded-3xl border border-[#C9A227]/60 bg-white p-4 shadow-[0_24px_50px_-20px_rgba(26,23,20,0.45)] sm:-left-14">
        <p className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.16em] text-[#8A6D1F]">
          {m.headcount} <span className="normal-case tracking-normal">{m.example}</span>
        </p>
        <ul className="mt-2.5 space-y-1.5 text-sm text-[#1A1714]">
          {m.rows.map(([fn, count]) => (
            <li key={fn} className="flex items-center justify-between">
              <span className="font-medium">{fn}</span>
              <span className="font-editorial text-lg font-semibold tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2.5 border-t border-[#E3D9C8] pt-2 text-xs leading-snug text-[#5A5348]">
          {m.food}
        </p>
      </div>
    </div>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await ensureDemoSeeded();
  const params = await searchParams;
  const lang: SupportedLang = params.lang === "hi" ? "hi" : "en";
  const copy = HOME_COPY[lang];
  const couple = await getSessionCouple();
  const existingWedding = couple ? await getCouplePrimaryWedding(couple.id) : null;
  const coupleCtaHref = couple
    ? existingWedding
      ? "/couple/dashboard"
      : "/couple/setup"
    : "/couple/login";
  const coupleCtaLabel = couple
    ? existingWedding
      ? copy.ctaDashboard
      : copy.ctaContinueSetup
    : copy.ctaStart;

  const cardTeaser = TEASER_IDS.map((id) =>
    CARD_TEMPLATES.find((t) => t.id === id)
  ).filter((t) => t && t.artwork);

  return (
    <div lang={lang} className="invite-scope overflow-x-clip bg-[#FAF7F2] text-[#1A1714]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#14100D]/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3 sm:px-8">
          <Link href={lang === "hi" ? "/?lang=hi" : "/"} className="inline-flex items-center gap-3">
            <span className="font-script text-3xl leading-none text-[#FAF7F2]">AreOne</span>
            <span className="hidden border-l border-white/25 pl-3 text-xs font-semibold tracking-[0.14em] text-[#EFE8DC] md:inline">
              {copy.brandTagline}
            </span>
          </Link>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-semibold tracking-[0.1em] text-[#EFE8DC]">
            <a href="#features" className="hidden min-h-[40px] items-center hover:text-white md:inline-flex">
              {copy.nav.features}
            </a>
            <Link href="/wedding-cards" className="inline-flex min-h-[40px] items-center hover:text-white">
              {copy.nav.cards}
            </Link>
            <a href="#pricing" className="hidden min-h-[40px] items-center hover:text-white md:inline-flex">
              {copy.nav.pricing}
            </a>
            <a href="#faq" className="hidden min-h-[40px] items-center hover:text-white md:inline-flex">
              {copy.nav.faq}
            </a>
            <Link href={`/w/${DEMO_SLUG}`} className="inline-flex min-h-[40px] items-center hover:text-white">
              {copy.nav.demo}
            </Link>
            <span
              className="inline-flex rounded-full border border-white/25 bg-white/10 p-0.5"
              role="group"
              aria-label="Language / भाषा"
            >
              <Link
                href="/"
                aria-current={lang === "en" ? "true" : undefined}
                className={`inline-flex min-h-[32px] items-center rounded-full px-3 text-xs font-semibold ${
                  lang === "en" ? "bg-[#FAF7F2] text-[#1A1714]" : "text-[#EFE8DC] hover:text-white"
                }`}
              >
                EN
              </Link>
              <Link
                href="/?lang=hi"
                aria-current={lang === "hi" ? "true" : undefined}
                className={`inline-flex min-h-[32px] items-center rounded-full px-3 text-xs font-semibold ${
                  lang === "hi" ? "bg-[#FAF7F2] text-[#1A1714]" : "text-[#EFE8DC] hover:text-white"
                }`}
              >
                हिंदी
              </Link>
            </span>
            <Link
              href={coupleCtaHref}
              className="hidden min-h-[44px] items-center gap-1.5 rounded-full bg-[#FAF7F2] px-5 sm:inline-flex text-xs font-semibold tracking-[0.1em] text-[#1A1714] transition hover:bg-[#F6E7C1]"
            >
              {coupleCtaLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero — owner original: dark blurred B/W backdrop, rich serif, favourite collage */}
        <section className="relative overflow-hidden bg-[#14100D]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/wedding-backdrop.jpg"
            alt=""
            aria-hidden
            className="hero-backdrop pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 75% 55% at 50% 0%, rgba(250,247,242,.14), transparent 60%), linear-gradient(180deg, rgba(20,16,13,.55), rgba(20,16,13,.78) 55%, rgba(20,16,13,.96))",
            }}
          />
          <div className="relative mx-auto w-full max-w-6xl px-5 pb-16 pt-16 text-center sm:px-8 sm:pt-24">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#E8CF8F]">
                {copy.collageEyebrow}
              </p>
              <h1 className="mx-auto mt-6 max-w-4xl text-[42px] leading-[1.08] text-[#FAF7F2] sm:text-7xl">
                {copy.collageTitleA}{" "}
                <span className="italic text-[#E8CF8F]">{copy.collageTitleB}</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#EFE8DC] sm:text-lg">
                {copy.collageBody}
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                <Link
                  href={coupleCtaHref}
                  className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-[#FAF7F2] px-8 text-sm font-semibold tracking-[0.08em] text-[#1A1714] shadow-[0_20px_44px_-16px_rgba(0,0,0,.8)] transition hover:bg-[#F6E7C1]"
                >
                  {coupleCtaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/w/${DEMO_SLUG}`}
                  className="btn-ghost-light min-h-[54px] px-8 text-sm font-semibold tracking-[0.08em]"
                >
                  {copy.heroDemo}
                </Link>
              </div>
              <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-[#EFE8DC]">
                {copy.heroChecks.map((item) => (
                  <li key={item} className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-[#E8CF8F]" /> {item}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal variant="zoom" delay={140} className="mt-14 text-left">
              <PhotoCollage photos={collagePhotos} />
            </Reveal>
            <div className="mt-10">
              <PhotoMarquee
                photos={[
                  { src: "/images/story/puja.webp", alt: "Puja" },
                  { src: "/images/story/haldi.webp", alt: "Haldi" },
                  { src: "/images/story/mehndi.webp", alt: "Mehndi" },
                  { src: "/images/collage/first-dance.jpg", alt: "Sangeet" },
                  { src: "/images/collage/jaimala-red.jpg", alt: "Jaimala" },
                  { src: "/images/story/shagun.webp", alt: "Shagun" },
                  { src: "/images/collage/confetti-celebration.jpg", alt: "Reception" },
                  { src: "/images/collage/marigold-shower.jpg", alt: "Marigold shower" },
                ]}
              />
            </div>
          </div>
        </section>

        {/* Trust strip — honest badges only */}
        <section aria-label="AreOne" className="border-b border-[#E3D9C8] bg-[#EFE8DC]/60">
          <ul className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-5 py-5 text-sm font-semibold text-[#1A1714] sm:px-8">
            {copy.trustBadges.map((badge) => (
              <li key={badge} className="inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#8A6D1F]" />
                {badge}
              </li>
            ))}
          </ul>
        </section>

        {/* New features on the original theme: one link replaces the group chats */}
        <section className="relative overflow-hidden bg-[#FAF7F2]">
          <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6D1F]">
                {copy.heroEyebrow}
              </p>
              <h2 className="mt-5 text-4xl leading-[1.12] text-[#1A1714] sm:text-6xl">
                {copy.heroTitleA}{" "}
                <span className="italic text-[#5C0A1E]">{copy.heroTitleB}</span>
              </h2>
              <div className="mt-6 h-px w-24 bg-[#C9A227]" aria-hidden />
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#5A5348] sm:text-lg">
                {copy.heroBody}
              </p>
              <div className="mt-8 flex flex-col gap-3.5 sm:flex-row">
                <Link
                  href={coupleCtaHref}
                  className="btn-invite inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full px-8 text-sm font-semibold tracking-[0.08em]"
                >
                  {coupleCtaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="#features"
                  className="btn-ivory-ghost min-h-[54px] px-8 text-sm font-semibold tracking-[0.08em]"
                >
                  {copy.nav.features}
                </Link>
              </div>
            </div>
            <Reveal variant="zoom" delay={150}>
              <div className="float-slow">
                <WhatsAppMock copy={copy} />
              </div>
            </Reveal>
          </div>
        </section>

        {/* Problem */}
        <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6D1F]">
            {copy.problemEyebrow}
          </p>
          <h2 className="mt-4 max-w-3xl text-3xl leading-tight text-[#1A1714] sm:text-5xl">
            {copy.problemTitleA}{" "}
            <span className="italic text-[#5C0A1E]">{copy.problemTitleB}</span>
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {copy.problems.map((problem) => (
              <article
                key={problem.title}
                className="rounded-[26px] border border-[#E3D9C8] bg-white p-7 shadow-[0_14px_36px_-24px_rgba(26,23,20,0.45)]"
              >
                <MessageCircle className="h-6 w-6 text-[#8A6D1F]" />
                <h3 className="mt-4 text-2xl leading-snug text-[#1A1714]">{problem.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5A5348]">{problem.body}</p>
              </article>
            ))}
          </div>
        </section>

        <ScrollCard copy={copy} />

        {/* Features */}
        <section id="features" className="scroll-mt-24 border-y border-[#E3D9C8] bg-[#EFE8DC]/50">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6D1F]">
              {copy.featuresEyebrow}
            </p>
            <h2 className="mt-4 max-w-3xl text-3xl leading-tight text-[#1A1714] sm:text-5xl">
              {copy.featuresTitleA}{" "}
              <span className="italic text-[#5C0A1E]">{copy.featuresTitleB}</span>
            </h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {copy.features.map((feature, i) => {
                const Icon = FEATURE_ICONS[i];
                const highlight = i === 0;
                return (
                  <article
                    key={feature.title}
                    className={`rounded-[26px] border p-6 ${
                      highlight
                        ? "border-[#1A1714] bg-[#1A1714] shadow-[0_20px_44px_-20px_rgba(26,23,20,0.6)]"
                        : "border-[#E3D9C8] bg-white"
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full border ${
                        highlight
                          ? "border-[#C9A227] text-[#F6E7C1]"
                          : "border-[#C9A227]/70 text-[#8A6D1F]"
                      }`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.7} />
                    </span>
                    <h3
                      className={`mt-4 text-xl leading-snug ${
                        highlight ? "text-[#FAF7F2]" : "text-[#1A1714]"
                      }`}
                    >
                      {feature.title}
                    </h3>
                    <p
                      className={`mt-2 text-sm leading-relaxed ${
                        highlight ? "text-[#EFE8DC]" : "text-[#5A5348]"
                      }`}
                    >
                      {feature.body}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6D1F]">
            {copy.stepsEyebrow}
          </p>
          <h2 className="mt-4 text-center text-3xl leading-tight text-[#1A1714] sm:text-5xl">
            {copy.stepsTitleA} <span className="italic text-[#5C0A1E]">{copy.stepsTitleB}</span>
          </h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {copy.steps.map((step, i) => (
              <li key={step.title} className="text-center">
                <span className="font-editorial mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#C9A227] bg-[#1A1714] text-3xl font-semibold text-[#FAF7F2]">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-2xl text-[#1A1714]">{step.title}</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#5A5348]">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Cards teaser */}
        <section className="border-y border-[#E3D9C8] bg-[#EFE8DC]/50">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6D1F]">
                  {copy.cardsEyebrow}
                </p>
                <h2 className="mt-4 max-w-2xl text-3xl leading-tight text-[#1A1714] sm:text-5xl">
                  {copy.cardsTitleA}{" "}
                  <span className="italic text-[#5C0A1E]">{copy.cardsTitleB}</span>
                </h2>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5A5348]">
                  {copy.cardsBody}
                </p>
              </div>
              <Link
                href="/wedding-cards"
                className="btn-invite inline-flex min-h-[52px] items-center gap-2 rounded-full px-7 text-sm font-semibold tracking-[0.06em]"
              >
                {copy.cardsCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              {cardTeaser.map((t, i) =>
                t ? (
                  <Reveal key={t.id} variant="flip" delay={(i % 4) * 110}>
                    <Link
                      href="/wedding-cards"
                      className="group block h-full overflow-hidden rounded-[22px] border border-[#E3D9C8] bg-white shadow-[0_16px_36px_-24px_rgba(26,23,20,0.5)] transition hover:border-[#C9A227]"
                    >
                      <InvitationCardPreview
                        template={t}
                        partner1Name="Aarav"
                        partner2Name="Diya"
                        dateLabel="14/02/2027"
                      />
                      <span className="flex items-center justify-between px-4 py-3">
                        <span>
                          <span className="block text-sm font-semibold text-[#1A1714]">{t.name}</span>
                          <span className="block text-xs text-[#5A5348]">{t.tagline}</span>
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#8A6D1F] transition group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </Reveal>
                ) : null
              )}
            </div>
          </div>
        </section>

        {/* Couple vs Planner */}
        <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <h2 className="text-center text-3xl leading-tight text-[#1A1714] sm:text-5xl">
            {copy.whoTitleA} <span className="italic text-[#5C0A1E]">{copy.whoTitleB}</span>
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <article className="rounded-[30px] border border-[#E3D9C8] bg-white p-8 shadow-[0_20px_44px_-28px_rgba(26,23,20,0.5)] sm:p-10">
              <Heart className="h-7 w-7 text-[#5C0A1E]" />
              <h3 className="mt-4 text-3xl text-[#1A1714]">{copy.coupleTitle}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#5A5348]">{copy.coupleBody}</p>
              <ul className="mt-5 space-y-2 text-sm font-medium text-[#1A1714]">
                {copy.couplePoints.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#8A6D1F]" /> {item}
                  </li>
                ))}
              </ul>
              <Link
                href={coupleCtaHref}
                className="btn-invite mt-7 inline-flex min-h-[52px] items-center gap-2 rounded-full px-7 text-sm font-semibold tracking-[0.06em]"
              >
                {coupleCtaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
            <article className="rounded-[30px] border border-[#C9A227]/70 bg-white p-8 shadow-[0_20px_44px_-28px_rgba(26,23,20,0.5)] sm:p-10">
              <Car className="h-7 w-7 text-[#8A6D1F]" />
              <h3 className="mt-4 text-3xl text-[#1A1714]">
                {copy.plannerTitle}{" "}
                <span className="align-middle text-xs font-bold uppercase tracking-[0.14em] text-[#8A6D1F]">
                  {copy.plannerSoon}
                </span>
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#5A5348]">{copy.plannerBody}</p>
              <ul className="mt-5 space-y-2 text-sm font-medium text-[#1A1714]">
                {copy.plannerPoints.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#8A6D1F]" /> {item}
                  </li>
                ))}
              </ul>
              <a
                href="https://www.instagram.com/__are__one__/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ivory-ghost mt-7 min-h-[52px] px-7 text-sm font-semibold tracking-[0.06em]"
              >
                {copy.plannerCta}
                <ArrowRight className="h-4 w-4" />
              </a>
            </article>
          </div>
        </section>

        {/* Pricing — honest pilot framing */}
        <section id="pricing" className="scroll-mt-24 border-y border-[#E3D9C8] bg-[#EFE8DC]/50">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6D1F]">
                  {copy.pricingEyebrow}
                </p>
                <h2 className="mt-4 text-3xl leading-tight text-[#1A1714] sm:text-5xl">
                  {copy.pricingTitleA}{" "}
                  <span className="italic text-[#5C0A1E]">{copy.pricingTitleB}</span>
                </h2>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5A5348]">
                  {copy.pricingBody}
                </p>
                <Link
                  href={coupleCtaHref}
                  className="btn-invite mt-8 inline-flex min-h-[54px] items-center gap-2 rounded-full px-8 text-sm font-semibold tracking-[0.06em]"
                >
                  {copy.pricingCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="rounded-[30px] border border-[#E3D9C8] bg-white p-8 sm:p-10">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#8A6D1F]">
                  <IndianRupee className="h-4 w-4" /> {copy.pricingCardTitle}
                </p>
                <ul className="mt-6 space-y-3.5 text-[15px] font-medium text-[#1A1714]">
                  {copy.pricingPoints.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6D1F]" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-7 border-t border-[#E3D9C8] pt-5 text-sm leading-relaxed text-[#5A5348]">
                  {copy.pricingNote}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto w-full max-w-4xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6D1F]">
            {copy.faqEyebrow}
          </p>
          <h2 className="mt-4 text-center text-3xl leading-tight text-[#1A1714] sm:text-5xl">
            {copy.faqTitleA} <span className="italic text-[#5C0A1E]">{copy.faqTitleB}</span>
          </h2>
          <div className="mt-12 space-y-3.5">
            {copy.faqs.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-[22px] border border-[#E3D9C8] bg-white px-6 py-5 open:shadow-[0_16px_36px_-28px_rgba(26,23,20,0.5)]"
              >
                <summary className="cursor-pointer list-none text-lg font-semibold text-[#1A1714] marker:hidden [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center justify-between gap-4">
                    {faq.q}
                    <span className="font-editorial text-2xl leading-none text-[#8A6D1F] transition group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#5A5348]">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Final CTA — the one dark maroon section */}
        <section className="relative overflow-hidden bg-[#14100D]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/collage/flower-shower.jpg"
            alt=""
            aria-hidden
            loading="lazy"
            className="hero-backdrop pointer-events-none absolute inset-0 h-full w-full object-cover opacity-60"
          />
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden
            style={{
              background:
                "radial-gradient(ellipse 70% 60% at 50% -10%, rgba(201,162,39,.22), transparent 60%), linear-gradient(170deg, rgba(20,16,13,.82), rgba(20,16,13,.94) 75%)",
            }}
          />
          <div className="relative mx-auto max-w-3xl px-5 py-20 text-center sm:px-8 sm:py-28">
            <p className="font-script text-5xl text-[#F6E7C1]">AreOne</p>
            <h2 className="mt-6 text-3xl leading-tight text-[#FAF7F2] sm:text-5xl">
              {copy.finalTitleA}{" "}
              <span className="italic text-[#F6E7C1]">{copy.finalTitleB}</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#EFE8DC]">
              {copy.finalBody}
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Link
                href={`/w/${DEMO_SLUG}`}
                className="btn-ghost-light min-h-[54px] px-8 text-sm font-semibold tracking-[0.06em]"
              >
                {copy.finalDemo}
              </Link>
              <Link
                href={coupleCtaHref}
                className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-[#FAF7F2] px-8 text-sm font-semibold tracking-[0.06em] text-[#1A1714] transition hover:bg-[#F6E7C1]"
              >
                {coupleCtaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#FAF7F2]">
        <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8">
          <div className="flex flex-wrap items-start justify-between gap-8">
            <div>
              <p className="font-script text-4xl text-[#1A1714]">AreOne</p>
              <p className="mt-1 text-xs font-semibold tracking-[0.14em] text-[#8A6D1F]">
                {copy.brandTagline}
              </p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#5A5348]">
                {copy.footerBody}
              </p>
            </div>
            <nav
              aria-label="Footer"
              className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm font-medium text-[#5A5348]"
            >
              <a href="#features" className="hover:text-white">{copy.nav.features}</a>
              <Link href="/wedding-cards" className="hover:text-white">{copy.nav.cards}</Link>
              <a href="#pricing" className="hover:text-white">{copy.nav.pricing}</a>
              <a href="#faq" className="hover:text-white">{copy.nav.faq}</a>
              <Link href={`/w/${DEMO_SLUG}`} className="hover:text-white">{copy.nav.demo}</Link>
              <Link href="/couple/login" className="hover:text-white">Couple login</Link>
              <Link href="/privacy" className="hover:text-white">Privacy</Link>
              <Link href="/terms" className="hover:text-white">Terms</Link>
            </nav>
          </div>
          <p className="mt-10 border-t border-[#E3D9C8] pt-6 text-xs text-[#5A5348]">
            {copy.footerNote}{" "}
            <a
              href="https://www.instagram.com/__are__one__/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#1A1714] underline decoration-[#C9A227] underline-offset-4"
            >
              @__are__one__
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
