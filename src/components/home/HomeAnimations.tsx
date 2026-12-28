"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { HomeCopy } from "@/lib/home-copy";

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

/**
 * Scroll-driven invitation card: as the visitor scrolls, the card
 * completes itself piece by piece (names -> date -> venue ->
 * functions -> RSVP ticks -> shagun goal -> complete card with
 * petals), over original happy-guests artwork. Guests happy,
 * nobody hustling. Reduced-motion shows the completed card.
 */
export function ScrollCard({ copy }: { copy: HomeCopy }) {
  const c = copy.scrollCard;
  const [active, setActive] = useState(0);
  const stepRefs = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reduced-motion: show completed card
      setActive(c.steps.length - 1);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const idx = Number((e.target as HTMLElement).dataset.step ?? 0);
            setActive((prev) => Math.max(prev, idx));
          }
        }
      },
      { rootMargin: "-42% 0px -42% 0px", threshold: 0 },
    );
    stepRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [c.steps.length]);

  const piece = (step: number) =>
    `transition-all duration-700 ease-out ${
      active >= step ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
    }`;
  const skeleton = (step: number, cls: string) =>
    active >= step ? "hidden" : `block rounded-full bg-[#1A1714]/10 ${cls}`;

  return (
    <section aria-label={c.titleA} className="relative overflow-x-clip bg-[#14100D]">
      {/* Original artwork: happy guests, no hustle (not the Pinterest reference) */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/happy-guests-celebration.webp"
          alt=""
          loading="lazy"
          className="sticky top-0 h-screen w-full object-cover opacity-70"
        />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(20,16,13,.82), rgba(20,16,13,.38) 30%, rgba(20,16,13,.5) 70%, rgba(20,16,13,.9))",
        }}
      />
      <div className="relative mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <Reveal className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E8CF8F]">
            {c.eyebrow}
          </p>
          <h2 className="mx-auto mt-4 max-w-3xl text-3xl leading-tight text-[#FAF7F2] sm:text-5xl">
            {c.titleA} <span className="italic text-[#F6E7C1]">{c.titleB}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#EFE8DC]">
            {c.body}
          </p>
        </Reveal>

        <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* The completing card — sticky while steps scroll past */}
          <div className="sticky top-20 z-10 self-start lg:top-24">
            <div className="relative mx-auto max-w-[420px] overflow-hidden rounded-[28px] border border-[#C9A227]/70 bg-[#FAF7F2] px-6 py-7 text-center shadow-[0_50px_100px_-40px_rgba(0,0,0,.85)] sm:px-9 sm:py-9">
              {active >= c.steps.length - 1 && (
                <span aria-hidden className="petals">
                  {Array.from({ length: 18 }).map((_, i) => (
                    <i key={i} style={{ left: `${(i * 53) % 100}%`, animationDelay: `${(i % 6) * 0.35}s` }} />
                  ))}
                </span>
              )}
              <div className="flex gap-1.5" aria-hidden>
                {c.steps.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
                      active >= i ? "bg-[#C9A227]" : "bg-[#1A1714]/12"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.24em] text-[#8A6D1F]">
                {c.example} · AreOne
              </p>
              <div className="invite-arch mx-auto mt-4 max-w-[320px] px-5 py-6">
                <p className={`text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5A5348] ${piece(0)}`}>
                  {c.together}
                </p>
                <p className={`font-script mt-2 text-4xl leading-tight text-[#1A1714] sm:text-[42px] ${piece(0)}`}>
                  {c.names}
                </p>
                <span className={`${skeleton(0, "mx-auto mt-3 h-8 w-44")}`} aria-hidden />
                <div className="mx-auto my-4 flex max-w-[180px] items-center gap-2" aria-hidden>
                  <span className="h-px flex-1 bg-[#C9A227]" />
                  <span className="text-[#C9A227]">◆</span>
                  <span className="h-px flex-1 bg-[#C9A227]" />
                </div>
                <p className={`font-editorial text-lg font-semibold text-[#1A1714] ${piece(1)}`}>{c.date}</p>
                <span className={`${skeleton(1, "mx-auto h-5 w-40")}`} aria-hidden />
                <p className={`mt-1 text-sm text-[#5A5348] ${piece(2)}`}>{c.venue}</p>
                <span className={`${skeleton(2, "mx-auto mt-1 h-4 w-48")}`} aria-hidden />
              </div>

              <ul className={`mt-5 grid grid-cols-2 gap-2 text-left ${piece(3)}`}>
                {c.functions.map((fn) => (
                  <li key={fn} className="rounded-xl border border-[#E3D9C8] bg-white px-3 py-2 text-xs font-semibold text-[#1A1714]">
                    {fn}
                  </li>
                ))}
              </ul>
              <div className={`${skeleton(3, "mt-5 h-16 w-full !rounded-2xl")}`} aria-hidden />

              <div className={`mt-4 flex flex-wrap justify-center gap-2 ${piece(4)}`}>
                {c.rsvp.map((r) => (
                  <span key={r} className="rounded-full bg-[#1A1714] px-3 py-1.5 text-xs font-semibold text-[#FAF7F2]">
                    {r}
                  </span>
                ))}
              </div>

              <div className={`mt-5 text-left ${piece(5)}`}>
                <div className="flex items-baseline justify-between text-xs font-semibold">
                  <span className="uppercase tracking-[0.14em] text-[#8A6D1F]">{c.goal}</span>
                  <span className="tabular-nums text-[#1A1714]">{c.goalAmount}</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#1A1714]/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#C9A227] to-[#5C0A1E] transition-[width] duration-1000 ease-out"
                    style={{ width: active >= 5 ? "68%" : "0%" }}
                  />
                </div>
              </div>

              <p
                className={`mt-6 rounded-full bg-[#5C0A1E] px-4 py-3 text-sm font-semibold text-[#FAF7F2] ${piece(6)}`}
                aria-live="polite"
              >
                {active >= 6 ? c.complete : "\u00a0"}
              </p>
            </div>
          </div>

          {/* Steps scrolling past the card */}
          <ol className="relative z-0 space-y-5 lg:space-y-0">
            {c.steps.map((step, i) => (
              <li
                key={step.title}
                data-step={i}
                ref={(el) => {
                  stepRefs.current[i] = el;
                }}
                className="flex items-center lg:min-h-[62vh]"
              >
                <article
                  className={`w-full rounded-[26px] border p-7 backdrop-blur transition-all duration-700 sm:p-8 ${
                    active >= i
                      ? "border-[#C9A227]/70 bg-[#FAF7F2]/95 shadow-[0_30px_60px_-30px_rgba(0,0,0,.8)]"
                      : "border-white/15 bg-[#14100D]/55"
                  }`}
                >
                  <p className={`font-editorial text-lg italic ${active >= i ? "text-[#8A6D1F]" : "text-[#E8CF8F]"}`}>
                    {String(i + 1).padStart(2, "0")} / {String(c.steps.length).padStart(2, "0")}
                  </p>
                  <h3 className={`mt-2 text-2xl leading-snug sm:text-3xl ${active >= i ? "text-[#1A1714]" : "text-[#FAF7F2]"}`}>
                    {step.title}
                  </h3>
                  <p className={`mt-3 text-base leading-relaxed ${active >= i ? "text-[#5A5348]" : "text-[#EFE8DC]"}`}>
                    {step.body}
                  </p>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
