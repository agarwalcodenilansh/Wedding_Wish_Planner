"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Scroll-triggered reveal wrapper (IntersectionObserver, reduced-motion safe via CSS). */
export function Reveal({
  children,
  className = "",
  delay = 0,
  variant = "up",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: "up" | "left" | "right" | "zoom" | "flip";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-inview={inView ? "true" : "false"}
      className={`reveal reveal-${variant} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/** Animated number counter that runs when scrolled into view. */
export function AnimatedCounter({
  to,
  suffix = "",
  className = "",
}: {
  to: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setValue(to);
          return;
        }
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / 1400);
          setValue(Math.round(to * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);

  return (
    <span ref={ref} className={className}>
      {value.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/** Infinite photo marquee strip. */
export function PhotoMarquee({ photos }: { photos: { src: string; alt: string }[] }) {
  const doubled = [...photos, ...photos];
  return (
    <div className="marquee" aria-hidden>
      <div className="marquee-track">
        {doubled.map((photo, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`${photo.src}-${i}`}
            src={photo.src}
            alt=""
            loading="lazy"
            className="marquee-photo"
          />
        ))}
      </div>
    </div>
  );
}

type Chapter = {
  id: string;
  step: string;
  title: string;
  hindi: string;
  body: string;
  photo: string;
  alt: string;
  widget: ReactNode;
};

function Bar({ label, pct, value }: { label: string; pct: number; value: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs font-semibold">
        <span>{label}</span>
        <span className="tabular-nums">{value}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#5C0A1E]/10">
        <div
          className="fill-bar h-full rounded-full bg-gradient-to-r from-[#C9A227] to-[#5C0A1E]"
          style={{ ["--fill" as string]: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function WidgetCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-5 rounded-3xl border border-[#C9A227]/50 bg-[#FFF9EE]/95 p-5 shadow-[0_20px_44px_-22px_rgba(66,6,21,0.65)]">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9A7B1E]">
        {title} · example
      </p>
      <div className="mt-3 space-y-3 text-[#5C0A1E]">{children}</div>
    </div>
  );
}

const CHAPTERS: Chapter[] = [
  {
    id: "puja",
    step: "01",
    title: "Puja se shuruaat",
    hindi: "॥ शुभ आरंभ ॥",
    body: "Ghar me diya jala, parivaar jud gaya. AreOne par sabse pehle shaadi ka page banta hai — naam, taareekh aur saare karyakram ek jagah, taaki har rishtedaar ko wahi jaankari mile jo sahi hai.",
    photo: "/images/story/puja.webp",
    alt: "Shaadi ki puja me jalte diye aur genda phool",
    widget: (
      <WidgetCard title="Shaadi page taiyaar">
        <p className="font-editorial text-2xl">Aarav ❤️ Diya</p>
        <p className="text-sm text-[#6B5A4E]">14/02/2027 · 5 karyakram · ek hi link</p>
      </WidgetCard>
    ),
  },
  {
    id: "haldi",
    step: "02",
    title: "Haldi ki dhoom",
    hindi: "हल्दी",
    body: "Haldi me kitne log aayenge? Guest apne link par har function ke liye alag haan bolta hai — haldi ka headcount alag, sangeet ka alag. Khana aur jagah ka andaza khatam, pakka number shuru.",
    photo: "/images/story/haldi.webp",
    alt: "Haldi samaroh me hansti dulhan aur genda phoolon ki baarish",
    widget: (
      <WidgetCard title="Haldi RSVP">
        <Bar label="Pakke aa rahe hain" pct={72} value="86 log" />
        <Bar label="Jawab baaki" pct={28} value="34 parivaar" />
      </WidgetCard>
    ),
  },
  {
    id: "mehndi",
    step: "03",
    title: "Mehndi ka rang",
    hindi: "मेहंदी",
    body: "Mehndi wale din bhi wahi sukoon — kis side se kaun aa raha hai, khana jain chahiye ya veg, sab pehle se pata. Ladkiwale aur ladkewale ki jaankari alag-alag surakshit rehti hai.",
    photo: "/images/story/mehndi.webp",
    alt: "Dulhan ke haathon par lagti mehndi",
    widget: (
      <WidgetCard title="Khana count">
        <Bar label="Veg" pct={64} value="64 plate" />
        <Bar label="Jain" pct={24} value="24 plate" />
        <Bar label="Bina lahsun-pyaaz" pct={12} value="12 plate" />
      </WidgetCard>
    ),
  },
  {
    id: "sangeet",
    step: "04",
    title: "Sangeet ki raat",
    hindi: "संगीत",
    body: "Function se pehle guest ko WhatsApp par yaad aa jaati hai — samay, jagah, map. Sirf unhe jinhone khud haan kaha ho. Koi spam nahi, koi 100 groups nahi.",
    photo: "/images/collage/first-dance.jpg",
    alt: "Sangeet me pehla dance",
    widget: (
      <WidgetCard title="WhatsApp reminder">
        <p className="rounded-2xl rounded-tl-md bg-[#1F2C34] px-4 py-3 text-sm leading-snug text-white">
          Namaste 🙏 Sangeet aaj shaam 7 baje, Shree Vatika Lawns me hai. Map
          yahi link par hai.
          <span className="typing-dots ml-2" aria-hidden>
            <span /> <span /> <span />
          </span>
        </p>
      </WidgetCard>
    ),
  },
  {
    id: "pheras",
    step: "05",
    title: "Pheras aur jaimala",
    hindi: "फेरे",
    body: "Bada din aa gaya. Guest ke paas card, samay aur map pehle se hai, isliye phone par “kaha aana hai?” wale sawaal nahi aate. Aap bas shaadi jiyo, list AreOne sambhalta hai.",
    photo: "/images/collage/jaimala-red.jpg",
    alt: "Jaimala ka pal, laal dupatta",
    widget: (
      <WidgetCard title="Shaadi ka headcount">
        <p className="font-editorial text-4xl font-semibold tabular-nums">
          <AnimatedCounter to={248} /> <span className="text-lg">log pakke</span>
        </p>
        <p className="text-sm text-[#6B5A4E]">Caterer ko guess nahi, pakka number gaya.</p>
      </WidgetCard>
    ),
  },
  {
    id: "shagun",
    step: "06",
    title: "Shagun, matlab ke saath",
    hindi: "शगुन",
    body: "Do mixer grinder wali galti dobara nahi. Couple apne sapne list karta hai — honeymoon, pehla ghar — aur guest shagun seedha couple ke UPI par bhejta hai. 0% cut, hum paisa chhoote bhi nahi.",
    photo: "/images/story/shagun.webp",
    alt: "Buzurg ke haathon se milta shagun ka lifafa",
    widget: (
      <WidgetCard title="Shagun goal">
        <Bar label="Honeymoon fund" pct={68} value="₹1,02,000 / ₹1,50,000" />
        <p className="text-sm text-[#6B5A4E]">Seedha UPI · 0% cut · duplicate gift nahi</p>
      </WidgetCard>
    ),
  },
  {
    id: "reception",
    step: "07",
    title: "Reception aur yaadein",
    hindi: "स्वागत",
    body: "Aakhri raat, phoolon ki baarish aur sabki photos ek jagah. Shaadi khatam ho jaati hai, par kahaani reh jaati hai — bilkul waise jaise aapne jee thi.",
    photo: "/images/collage/confetti-celebration.jpg",
    alt: "Gulaab ki pankhudiyon ke beech parivaar ka jashn",
    widget: (
      <WidgetCard title="Yaadein">
        <p className="font-editorial text-4xl font-semibold tabular-nums">
          <AnimatedCounter to={100} suffix="%" />{" "}
          <span className="text-lg">ek jagah</span>
        </p>
        <p className="text-sm text-[#6B5A4E]">Photos, RSVP aur shagun — sab ek link par.</p>
      </WidgetCard>
    ),
  },
];

/** Animated wedding-story chapters: scroll karte hi shaadi aage badhti hai. */
export function WeddingStory() {
  return (
    <section aria-label="Shaadi ki kahaani" className="relative overflow-hidden bg-[#420615]">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 70% 40% at 50% 0%, rgba(201,162,39,.18), transparent 60%), linear-gradient(180deg,#420615,#5C0A1E 45%,#420615)",
        }}
      />
      <div className="relative mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <Reveal className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A227]">
            Scroll karo, shaadi aage badhegi
          </p>
          <h2 className="mx-auto mt-4 max-w-3xl text-3xl leading-tight text-[#FFF9EE] sm:text-5xl">
            Puja se reception tak,{" "}
            <span className="italic text-[#F6E7C1]">har pal ek kahaani.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#EEE7DA]">
            Neeche scroll karte jao — jaise shaadi ke din beet-te hain, waise hi
            AreOne har karyakram ko sambhalta jaata hai.
          </p>
        </Reveal>

        <div className="story-rail relative mt-16 space-y-20 sm:space-y-28">
          {CHAPTERS.map((chapter, index) => {
            const flip = index % 2 === 1;
            return (
              <article
                key={chapter.id}
                className="relative grid items-center gap-8 md:grid-cols-2 md:gap-14"
              >
                <span className="story-dot" aria-hidden>
                  {chapter.step}
                </span>
                <Reveal variant={flip ? "right" : "left"} className={flip ? "md:order-2" : ""}>
                  <div className="story-photo group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={chapter.photo} alt={chapter.alt} loading="lazy" />
                    <span className="story-photo-shine" aria-hidden />
                    <span className="absolute bottom-4 left-4 rounded-full bg-[#420615]/80 px-4 py-1.5 text-xs font-semibold tracking-[0.14em] text-[#F6E7C1] backdrop-blur">
                      {chapter.hindi}
                    </span>
                  </div>
                </Reveal>
                <Reveal variant={flip ? "left" : "right"} delay={120} className={flip ? "md:order-1" : ""}>
                  <p className="font-editorial text-lg italic text-[#C9A227]">
                    Adhyay {chapter.step}
                  </p>
                  <h3 className="mt-2 text-3xl leading-tight text-[#FFF9EE] sm:text-4xl">
                    {chapter.title}
                  </h3>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-[#EEE7DA]">
                    {chapter.body}
                  </p>
                  {chapter.widget}
                </Reveal>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
