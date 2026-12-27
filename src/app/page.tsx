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
import { InvitationCardPreview } from "@/components/InvitationCardPreview";
import { PhotoCollage, type CollagePhoto } from "@/components/PhotoCollage";
import { PhotoMarquee, Reveal, WeddingStory } from "@/components/home/HomeAnimations";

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

const PETALS = [
  { left: "6%", size: 12, delay: "0s", dur: "11s" },
  { left: "18%", size: 9, delay: "2.5s", dur: "13s" },
  { left: "34%", size: 14, delay: "1.2s", dur: "10s" },
  { left: "52%", size: 10, delay: "4s", dur: "14s" },
  { left: "68%", size: 13, delay: "0.8s", dur: "12s" },
  { left: "82%", size: 9, delay: "3.2s", dur: "11.5s" },
  { left: "93%", size: 12, delay: "5s", dur: "13.5s" },
];

export const dynamic = "force-dynamic";

const TRUST_BADGES = [
  "Pilot weddings ke liye taiyaar",
  "0% cut on shagun",
  "Guest ko app download nahi karna",
  "Hindi me asaan",
];

const PROBLEMS = [
  {
    title: "100 WhatsApp groups, zero clarity",
    body: "Haldi ka group alag, sangeet ka alag, mama ji ka forward alag. Kaun aa raha hai, kab aa raha hai — kisi ko pakka nahi pata. Shaadi se ek hafta pehle phone bajna band hi nahi hota.",
  },
  {
    title: "Do mixer grinder, ek hi kitchen",
    body: "Bina list ke shagun matlab duplicate gifts. Teen rishtedaar wahi cheez le aate hain jo pehle se ghar me hai — aur jo sach me chahiye tha, woh reh jaata hai.",
  },
  {
    title: "Khana guess pe, plate count andhere me",
    body: "Caterer poochta hai: kitne log? Jawab hota hai andaza. Phir ya khana kam padta hai, ya 100 plate waste. Jain, veg, bina lahsun-pyaaz — ye sab bhi guess hi hota hai.",
  },
];

const FEATURES = [
  {
    icon: CalendarCheck2,
    title: "Har function ka alag RSVP",
    body: "Haldi, mehndi, sangeet, shaadi, reception — guest har karyakram ke liye alag haan/na bolta hai, saath me kitne log aayenge woh bhi. Yehi AreOne ki sabse badi taakat hai.",
    highlight: true,
  },
  {
    icon: Users,
    title: "Guest list, ek saaf jagah",
    body: "Kaun kis side se hai, kitne log aayenge, khana kaisa — sab ek saaf list me, Excel ke jhanjhat bina. Travel / pickup details jald aa rahe hain (coming soon).",
  },
  {
    icon: BellRing,
    title: "WhatsApp reminders — coming soon",
    body: "Guest ka opt-in aaj hi record ho jaata hai. Automatic WhatsApp reminders abhi ban rahe hain — jab launch honge, sirf haan bolne walon ko function se pehle samay aur jagah ki yaad jayegi. Spam nahi.",
  },
  {
    icon: Mail,
    title: "Invitation cards gallery",
    body: "Har function ke liye khoobsurat design — haldi ke gende se walima ke gulaab tak. Card live hai: design badlo, link wahi rehta hai.",
  },
  {
    icon: Gift,
    title: "Shagun goals, seedha UPI",
    body: "Honeymoon, pehla ghar — apne sapne list karo. Guest shagun seedha aapke UPI par bhejta hai. 0% cut, hum paisa chhoote bhi nahi.",
  },
  {
    icon: Languages,
    title: "Hindi guest experience, bina OTP",
    body: "Dadi ji ko OTP nahi chahiye. Personal link kholo, bade button dabao, jawab gaya. Hindi aur English dono me.",
  },
  {
    icon: ShieldCheck,
    title: "Ladkiwale / ladkewale privacy",
    body: "Ladkiwale / ladkewale side-wise list, aur guest page par naam ya rakam dikhegi ya nahi — ye couple tay karta hai.",
  },
  {
    icon: Camera,
    title: "Photos aur yaadein",
    body: "Guest apni photos ek jagah share karte hain — shaadi ke baad 50 alag chats me dhundna nahi padta.",
  },
];

const STEPS = [
  {
    n: "1",
    title: "Shaadi banao",
    body: "Naam, taareekh, functions aur card design chunein. Do minute lagte hain, koi card-payment nahi chahiye shuru karne ke liye.",
  },
  {
    n: "2",
    title: "Guest link bhejo",
    body: "Har guest ko uska personal link WhatsApp par bhej dein. App nahi, OTP nahi — link khola, jawab diya.",
  },
  {
    n: "3",
    title: "Sab automatic",
    body: "RSVP, har function ka headcount aur shagun — dashboard par sab khud update hota rehta hai. Aap shaadi enjoy karo.",
  },
];

const FAQS = [
  {
    q: "Guest ko app download karna padega?",
    a: "Bilkul nahi. Guest ko ek personal link milta hai — WhatsApp par tap karo, page khul gaya, haan/na dabao, ho gaya. Koi app nahi, koi OTP nahi, koi password nahi.",
  },
  {
    q: "Har function ka alag RSVP kaise kaam karta hai?",
    a: "Guest ke link par saare karyakram alag-alag dikhte hain — haldi, mehndi, sangeet, shaadi, reception. Har ek ke liye woh haan, na ya shayad bol sakta hai aur bata sakta hai ki kul kitne log aayenge. Aapko har function ka pakka headcount milta hai.",
  },
  {
    q: "Shagun ka paisa kaha jayega?",
    a: "Seedha couple ke UPI ID par. AreOne paisa kabhi apne paas nahi rakhta aur 0% cut leta hai — jo guest bhejta hai, pura ka pura aapko milta hai.",
  },
  {
    q: "Hindi me chalega?",
    a: "Haan, guest page Hindi aur English dono me hai, bade saaf button ke saath. Bade-buzurg bhi bina kisi ki madad ke RSVP kar sakte hain.",
  },
  {
    q: "Mera data safe hai?",
    a: "Guest list aur RSVP sirf couple ko dikhta hai. Har guest ka link personal hota hai, aur ladkiwale/ladkewale ki jaankari alag rakhi ja sakti hai. Hum aapka data bechte nahi hain. Detail ke liye Privacy page dekhein.",
  },
  {
    q: "Wedding planner ke liye kya hai?",
    a: "Kai shaadiyon wala planner dashboard abhi ban raha hai (coming soon). Pilot me planners humse baat karke ek-ek shaadi AreOne par chala sakte hain — neeche planner section se baat shuru karein.",
  },
];

function WhatsAppMock() {
  return (
    <div className="relative mx-auto w-full max-w-[360px]">
      <div className="overflow-hidden rounded-[36px] border border-[#C9A227]/50 bg-[#0B141A] shadow-[0_40px_80px_-24px_rgba(0,0,0,0.85)]">
        <div className="flex items-center gap-3 bg-[#1F2C34] px-4 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#5C0A1E] font-script text-lg text-[#F6E7C1]">
            A
          </span>
          <span>
            <span className="block text-sm font-semibold text-white">
              Aarav ❤️ Diya ki Shaadi
            </span>
            <span className="block text-[11px] text-white/60">AreOne invitation</span>
          </span>
        </div>
        <div className="space-y-2.5 bg-[#0B141A] px-3.5 py-4 [background-image:radial-gradient(rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:14px_14px]">
          <div className="max-w-[86%] rounded-2xl rounded-tl-md bg-[#1F2C34] p-2 text-white shadow">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/templates/shaadi-pheras.webp"
              alt="Shaadi invitation card"
              className="aspect-[3/2] w-full rounded-xl object-cover object-top"
            />
            <p className="px-1.5 pb-1 pt-2 text-[13px] leading-snug">
              Namaste Sharma ji 🙏 Aarav aur Diya ki shaadi me aapko bulaya gaya
              hai. Neeche tap karke batayein — aap kin karyakramon me aayenge?
            </p>
          </div>
          <div className="ml-auto max-w-[86%] rounded-2xl rounded-tr-md bg-[#005C4B] px-3.5 py-2.5 text-[13px] text-white shadow">
            <p className="font-semibold">Haan, hum aa rahe hain! 🎉</p>
            <p className="mt-1.5 flex flex-wrap gap-1.5">
              {["Haldi ✓", "Sangeet ✓", "Shaadi ✓", "Reception ✓"].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-medium"
                >
                  {chip}
                </span>
              ))}
            </p>
            <p className="mt-1.5 text-white/85">Kul 4 log · Khana: Jain</p>
          </div>
          <div className="max-w-[86%] rounded-2xl rounded-tl-md bg-[#1F2C34] px-3.5 py-2.5 text-[13px] leading-snug text-white shadow">
            Dhanyavaad! 🙏 Sangeet kal shaam 7 baje, Shree Vatika Lawns me hai.
            Map aur samay yahi link par mil jayega.
          </div>
        </div>
      </div>

      {/* Headcount preview card */}
      <div className="relative z-10 mx-auto -mt-7 w-[260px] max-w-[86%] rounded-3xl border border-[#C9A227]/60 bg-[#FFF9EE] p-4 shadow-[0_24px_50px_-16px_rgba(0,0,0,0.7)] sm:-left-14">
        <p className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A7B1E]">
          Headcount <span className="normal-case tracking-normal text-[#9A7B1E]/70">example</span>
        </p>
        <ul className="mt-2.5 space-y-1.5 text-sm text-[#5C0A1E]">
          {[
            ["Haldi", "86 log"],
            ["Sangeet", "142 log"],
            ["Reception", "210 log"],
          ].map(([fn, count]) => (
            <li key={fn} className="flex items-center justify-between">
              <span className="font-medium">{fn}</span>
              <span className="font-editorial text-lg font-semibold tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2.5 border-t border-[#C9A227]/40 pt-2 text-[11px] leading-snug text-[#6B5A4E]">
          Khana: 160 veg · 38 jain · 12 non-veg — caterer ko pakka number.
        </p>
      </div>
    </div>
  );
}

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
    : "Apni shaadi shuru karo";

  const cardTeaser = CARD_TEMPLATES.filter((t) => t.artwork);

  return (
    <div className="invite-scope overflow-x-hidden bg-[#FFF9EE] text-[#3A2A22]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#C9A227]/30 bg-[#420615]/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3 sm:px-8">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="font-script text-3xl leading-none text-[#F6E7C1]">AreOne</span>
            <span className="hidden border-l border-[#F6E7C1]/30 pl-3 text-[11px] font-semibold tracking-[0.14em] text-[#EEE7DA] md:inline">
              Shagun with meaning
            </span>
          </Link>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-semibold tracking-[0.1em] text-[#EEE7DA]">
            <a href="#features" className="hidden min-h-[40px] items-center hover:text-[#F6E7C1] md:inline-flex">
              Features
            </a>
            <Link href="/wedding-cards" className="inline-flex min-h-[40px] items-center hover:text-[#F6E7C1]">
              Wedding Cards
            </Link>
            <a href="#pricing" className="hidden min-h-[40px] items-center hover:text-[#F6E7C1] md:inline-flex">
              Pricing
            </a>
            <a href="#faq" className="hidden min-h-[40px] items-center hover:text-[#F6E7C1] md:inline-flex">
              FAQ
            </a>
            <Link href={`/w/${DEMO_SLUG}`} className="inline-flex min-h-[40px] items-center hover:text-[#F6E7C1]">
              Demo
            </Link>
            <Link
              href={coupleCtaHref}
              className="btn-invite inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 text-xs font-semibold tracking-[0.1em]"
            >
              {coupleCtaLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#420615]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/wedding-backdrop.jpg"
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden
            style={{
              background:
                "radial-gradient(ellipse 75% 55% at 15% -5%, rgba(201,162,39,.22), transparent 60%), linear-gradient(165deg, rgba(92,10,30,.88) 0%, rgba(66,6,21,.94) 70%)",
            }}
          />
          <div className="hero-petals pointer-events-none absolute inset-0" aria-hidden>
            {PETALS.map((petal, i) => (
              <span
                key={i}
                style={{
                  left: petal.left,
                  width: petal.size,
                  height: petal.size,
                  animationDelay: petal.delay,
                  animationDuration: petal.dur,
                }}
              />
            ))}
          </div>
          <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pb-24 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-2 lg:pb-28">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A227]">
                ॥ शुभ विवाह ॥ · Guest list + RSVP + Cards + Shagun
              </p>
              <h1 className="mt-5 text-4xl leading-[1.12] text-[#FFF9EE] sm:text-6xl">
                Shaadi ke 100 WhatsApp groups,{" "}
                <span className="italic text-[#F6E7C1]">ab ek jagah.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#EEE7DA] sm:text-lg">
                AreOne me poori shaadi ek link par hai — guest list, har function
                ka alag RSVP, khoobsurat invitation cards aur shagun seedha aapke
                UPI par. Guest ko app download nahi karna, OTP nahi bharna.
                Bas link kholo, haan bolo.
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
                  href={`/w/${DEMO_SLUG}`}
                  className="btn-ivory-ghost min-h-[54px] px-8 text-sm font-semibold tracking-[0.08em]"
                >
                  Demo dekho
                </Link>
              </div>
              <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-[#EEE7DA]">
                {["2 minute me shuru", "Card preview free", "0% cut on shagun"].map((item) => (
                  <li key={item} className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-[#C9A227]" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <Reveal variant="zoom" delay={150}><div className="float-slow"><WhatsAppMock /></div></Reveal>
          </div>
        </section>

        {/* Trust strip — honest badges only */}
        <section aria-label="AreOne vaade" className="border-b border-[#C9A227]/30 bg-[#FFF9EE]">
          <ul className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-5 py-5 text-sm font-semibold text-[#5C0A1E] sm:px-8">
            {TRUST_BADGES.map((badge) => (
              <li key={badge} className="inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#C9A227]" />
                {badge}
              </li>
            ))}
          </ul>
        </section>

        {/* Photo collage — owner favourite, restored */}
        <section className="relative overflow-hidden bg-[#2A050F]">
          <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <Reveal className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A227]">
                Every little detail, one beautiful beginning
              </p>
              <h2 className="mx-auto mt-4 max-w-3xl text-3xl leading-tight text-[#FFF9EE] sm:text-5xl">
                More than a wedding,{" "}
                <span className="italic text-[#F6E7C1]">a lifetime of memories begins here.</span>
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#EEE7DA]">
                From the first invitation to the last dance — har pal, har photo,
                har rishtedaar, ek hi jagah. Photo par touch karo, rang aa jayega.
              </p>
            </Reveal>
            <Reveal variant="zoom" delay={120} className="mt-12">
              <PhotoCollage photos={collagePhotos} />
            </Reveal>
            <div className="mt-12">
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

        {/* Problem */}
        <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9A7B1E]">
            Problem pehchano
          </p>
          <h2 className="mt-4 max-w-3xl text-3xl leading-tight text-[#5C0A1E] sm:text-5xl">
            Shaadi khushi ka kaam hai.{" "}
            <span className="italic">List sambhalna nahi hona chahiye.</span>
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {PROBLEMS.map((problem) => (
              <article
                key={problem.title}
                className="rounded-[26px] border border-[#C9A227]/40 bg-white/70 p-7 shadow-[0_14px_36px_-20px_rgba(92,10,30,0.45)]"
              >
                <MessageCircle className="h-6 w-6 text-[#C9A227]" />
                <h3 className="mt-4 text-2xl leading-snug text-[#5C0A1E]">{problem.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#6B5A4E]">{problem.body}</p>
              </article>
            ))}
          </div>
        </section>

        <WeddingStory />

        {/* Features */}
        <section id="features" className="scroll-mt-24 bg-[#5C0A1E]">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A227]">
              Sab kuch, ek jagah
            </p>
            <h2 className="mt-4 max-w-3xl text-3xl leading-tight text-[#FFF9EE] sm:text-5xl">
              Ek link. <span className="italic text-[#F6E7C1]">Poori shaadi sambhal jaati hai.</span>
            </h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.title}
                    className={`rounded-[26px] border p-6 ${
                      feature.highlight
                        ? "border-[#C9A227] bg-[#FFF9EE] shadow-[0_20px_44px_-18px_rgba(0,0,0,0.6)]"
                        : "border-[#F6E7C1]/20 bg-[#420615]/70"
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full border ${
                        feature.highlight
                          ? "border-[#C9A227] bg-[#5C0A1E] text-[#F6E7C1]"
                          : "border-[#C9A227]/50 text-[#F6E7C1]"
                      }`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.7} />
                    </span>
                    <h3
                      className={`mt-4 text-xl leading-snug ${
                        feature.highlight ? "text-[#5C0A1E]" : "text-[#FFF9EE]"
                      }`}
                    >
                      {feature.title}
                    </h3>
                    <p
                      className={`mt-2 text-sm leading-relaxed ${
                        feature.highlight ? "text-[#6B5A4E]" : "text-[#EEE7DA]/85"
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
          <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-[#9A7B1E]">
            Kaise kaam karta hai
          </p>
          <h2 className="mt-4 text-center text-3xl leading-tight text-[#5C0A1E] sm:text-5xl">
            Teen step. <span className="italic">Bas.</span>
          </h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((step) => (
              <li key={step.n} className="text-center">
                <span className="font-editorial mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#C9A227] bg-[#5C0A1E] text-3xl font-semibold text-[#F6E7C1]">
                  {step.n}
                </span>
                <h3 className="mt-5 text-2xl text-[#5C0A1E]">{step.title}</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#6B5A4E]">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Cards teaser — all 8 artworks */}
        <section className="border-y border-[#C9A227]/30 bg-[#F6EAD2]/60">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9A7B1E]">
                  ॥ शुभ विवाह ॥ · Invitation Cards
                </p>
                <h2 className="mt-4 max-w-2xl text-3xl leading-tight text-[#5C0A1E] sm:text-5xl">
                  Har function ka apna card —{" "}
                  <span className="italic">preview bilkul free.</span>
                </h2>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#6B5A4E]">
                  Design chunein aur wahi card guests ke liye live wedding page ban
                  jaata hai — RSVP aur shagun ke saath juda hua.
                </p>
              </div>
              <Link
                href="/wedding-cards"
                className="btn-invite inline-flex min-h-[52px] items-center gap-2 rounded-full px-7 text-sm font-semibold tracking-[0.06em]"
              >
                Saare designs dekho
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              {cardTeaser.map((t, i) => (
                <Reveal key={t.id} variant="flip" delay={(i % 4) * 110}>
                <Link
                  key={t.id}
                  href="/wedding-cards"
                  className="group block h-full overflow-hidden rounded-[22px] border border-[#C9A227]/40 bg-[#1E1B18] shadow-[0_16px_36px_-20px_rgba(66,6,21,0.7)] transition hover:border-[#C9A227]"
                >
                  <InvitationCardPreview
                    template={t}
                    partner1Name="Aarav"
                    partner2Name="Diya"
                    dateLabel="14/02/2027"
                  />
                  <span className="flex items-center justify-between px-4 py-3">
                    <span>
                      <span className="block text-sm font-semibold text-[#FAF7F0]">{t.name}</span>
                      <span className="block text-xs text-[#EEE7DA]/55">{t.tagline}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#C9A227] transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Couple vs Planner */}
        <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <h2 className="text-center text-3xl leading-tight text-[#5C0A1E] sm:text-5xl">
            Aap kaun hain? <span className="italic">Wahi raasta chunein.</span>
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <article className="rounded-[30px] border border-[#C9A227]/50 bg-white/80 p-8 shadow-[0_20px_44px_-24px_rgba(92,10,30,0.55)] sm:p-10">
              <Heart className="h-7 w-7 text-[#5C0A1E]" />
              <h3 className="mt-4 text-3xl text-[#5C0A1E]">Couples ke liye</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#6B5A4E]">
                Apni shaadi ka page banayein — guest list, har function ka RSVP,
                card design aur shagun goals. Parivaar ko ek link, aapko pakka
                headcount aur sukoon.
              </p>
              <ul className="mt-5 space-y-2 text-sm font-medium text-[#5C0A1E]">
                {["2 minute me setup", "Guest ko app/OTP nahi", "Shagun par 0% cut"].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#C9A227]" /> {item}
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
            <article className="rounded-[30px] border border-[#C9A227]/60 bg-[#420615] p-8 shadow-[0_20px_44px_-24px_rgba(66,6,21,0.8)] sm:p-10">
              <Car className="h-7 w-7 text-[#C9A227]" />
              <h3 className="mt-4 text-3xl text-[#FFF9EE]">
                Wedding planners ke liye{" "}
                <span className="align-middle text-xs font-bold uppercase tracking-[0.14em] text-[#C9A227]">
                  Coming soon
                </span>
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#EEE7DA]/90">
                Kai shaadiyon ke guest, RSVP aur headcount ek dashboard par —
                ye planner dashboard abhi ban raha hai. Pilot me hum planners
                ke saath milkar ise bana rahe hain, taaki caterer ko guess
                nahi, pakka number mile.
              </p>
              <ul className="mt-5 space-y-2 text-sm font-medium text-[#F6E7C1]">
                {[
                  "Kai shaadiyaan, ek dashboard (coming soon)",
                  "Per-function headcount, aaj hi live hai",
                  "Travel / pickup details (coming soon)",
                  "Pilot batch me seedhi baat-cheet",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#C9A227]" /> {item}
                  </li>
                ))}
              </ul>
              <a
                href="https://www.instagram.com/__are__one__/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ivory-ghost mt-7 min-h-[52px] px-7 text-sm font-semibold tracking-[0.06em]"
              >
                Pilot ke liye baat karo
                <ArrowRight className="h-4 w-4" />
              </a>
            </article>
          </div>
        </section>

        {/* Pricing — honest pilot framing */}
        <section id="pricing" className="scroll-mt-24 bg-[#5C0A1E]">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A227]">
                  Pricing
                </p>
                <h2 className="mt-4 text-3xl leading-tight text-[#FFF9EE] sm:text-5xl">
                  Ek shaadi, ek saaf price.{" "}
                  <span className="italic text-[#F6E7C1]">Jald aa raha hai.</span>
                </h2>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#EEE7DA]">
                  Hum pilot weddings ke saath AreOne ko perfect kar rahe hain, isliye
                  final pricing abhi ghoshit nahi ki hai. Pilot me shamil couples ko
                  early-access milega — aur shagun par hamesha 0% cut rahega, ye
                  vaada pakka hai.
                </p>
                <Link
                  href={coupleCtaHref}
                  className="btn-invite mt-8 inline-flex min-h-[54px] items-center gap-2 rounded-full px-8 text-sm font-semibold tracking-[0.06em]"
                >
                  Early access ke liye shuru karo
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="rounded-[30px] border border-[#C9A227]/60 bg-[#FFF9EE] p-8 sm:p-10">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#9A7B1E]">
                  <IndianRupee className="h-4 w-4" /> Per-wedding plan me shamil
                </p>
                <ul className="mt-6 space-y-3.5 text-[15px] font-medium text-[#5C0A1E]">
                  {[
                    "Guest list + har function ka RSVP",
                    "Invitation card designs + live wedding page",
                    "Per-function headcount (travel / pickup details coming soon)",
                    "WhatsApp reminders — coming soon (guest ki marzi se)",
                    "Shagun goals — seedha UPI, 0% cut",
                    "Hindi + English guest experience",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#C9A227]" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-7 border-t border-[#C9A227]/40 pt-5 text-sm leading-relaxed text-[#6B5A4E]">
                  Pilot pricing jald aa rahi hai. Tab tak demo dekhein aur apni
                  shaadi ka page banana shuru karein.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto w-full max-w-4xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-[#9A7B1E]">
            Sawaal-jawaab
          </p>
          <h2 className="mt-4 text-center text-3xl leading-tight text-[#5C0A1E] sm:text-5xl">
            Mann me jo hai, <span className="italic">yahi pooch liya.</span>
          </h2>
          <div className="mt-12 space-y-3.5">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-[22px] border border-[#C9A227]/40 bg-white/80 px-6 py-5 open:shadow-[0_16px_36px_-24px_rgba(92,10,30,0.55)]"
              >
                <summary className="cursor-pointer list-none text-lg font-semibold text-[#5C0A1E] marker:hidden [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center justify-between gap-4">
                    {faq.q}
                    <span className="font-editorial text-2xl leading-none text-[#C9A227] transition group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#6B5A4E]">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Sample + final CTA */}
        <section className="relative overflow-hidden bg-[#420615]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/collage/flower-shower.jpg"
            alt=""
            aria-hidden
            loading="lazy"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden
            style={{
              background:
                "radial-gradient(ellipse 70% 60% at 50% -10%, rgba(201,162,39,.25), transparent 60%), linear-gradient(170deg, rgba(92,10,30,.9), rgba(66,6,21,.95) 75%)",
            }}
          />
          <div className="relative mx-auto max-w-3xl px-5 py-20 text-center sm:px-8 sm:py-28">
            <p className="font-script text-5xl text-[#F6E7C1]">AreOne</p>
            <h2 className="mt-6 text-3xl leading-tight text-[#FFF9EE] sm:text-5xl">
              Pehle sample shaadi dekho,{" "}
              <span className="italic text-[#F6E7C1]">phir apni banao.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#EEE7DA]">
              Demo wedding me card, karyakram aur shagun — sab live hai, bilkul
              waise jaise aapke guest dekhenge.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Link
                href={`/w/${DEMO_SLUG}`}
                className="btn-ivory-ghost min-h-[54px] px-8 text-sm font-semibold tracking-[0.06em]"
              >
                Sample wedding dekho
              </Link>
              <Link
                href={coupleCtaHref}
                className="btn-invite inline-flex min-h-[54px] items-center gap-2 rounded-full px-8 text-sm font-semibold tracking-[0.06em]"
              >
                {coupleCtaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#2A050F]">
        <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8">
          <div className="flex flex-wrap items-start justify-between gap-8">
            <div>
              <p className="font-script text-4xl text-[#F6E7C1]">AreOne</p>
              <p className="mt-1 text-xs font-semibold tracking-[0.14em] text-[#C9A227]">
                Shagun with meaning
              </p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#EEE7DA]/75">
                Guest list, RSVP, invitation cards aur shagun — Indian shaadiyon
                ke liye, ek hi jagah. Shagun seedha couple ke UPI par, 0% cut.
              </p>
            </div>
            <nav
              aria-label="Footer"
              className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm font-medium text-[#EEE7DA]"
            >
              <a href="#features" className="hover:text-[#F6E7C1]">Features</a>
              <Link href="/wedding-cards" className="hover:text-[#F6E7C1]">Wedding Cards</Link>
              <a href="#pricing" className="hover:text-[#F6E7C1]">Pricing</a>
              <a href="#faq" className="hover:text-[#F6E7C1]">FAQ</a>
              <Link href={`/w/${DEMO_SLUG}`} className="hover:text-[#F6E7C1]">Demo wedding</Link>
              <Link href="/couple/login" className="hover:text-[#F6E7C1]">Couple login</Link>
              <Link href="/privacy" className="hover:text-[#F6E7C1]">Privacy</Link>
              <Link href="/terms" className="hover:text-[#F6E7C1]">Terms</Link>
            </nav>
          </div>
          <p className="mt-10 border-t border-[#F6E7C1]/15 pt-6 text-xs text-[#EEE7DA]/55">
            AreOne pilot phase me hai — pricing jald ghoshit hogi. Koi sawaal ho to
            Instagram par baat karein:{" "}
            <a
              href="https://www.instagram.com/__are__one__/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#F6E7C1] underline decoration-[#C9A227]/60 underline-offset-4"
            >
              @__are__one__
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
