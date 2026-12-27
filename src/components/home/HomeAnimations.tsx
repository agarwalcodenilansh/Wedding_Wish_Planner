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
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#1A1714]/10">
        <div
          className="fill-bar h-full rounded-full bg-gradient-to-r from-[#C9A227] to-[#1A1714]"
          style={{ ["--fill" as string]: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function WidgetCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-5 rounded-3xl border border-[#E3D9C8] bg-white p-5 shadow-[0_20px_44px_-24px_rgba(26,23,20,0.45)]">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8A6D1F]">
        {title} · example
      </p>
      <div className="mt-3 space-y-3 text-[#1A1714]">{children}</div>
    </div>
  );
}

const CHAPTER_META: Array<Omit<Chapter, "title" | "body" | "widget"> & { barPct?: number }> = [
  { id: "puja", step: "01", hindi: "॥ शुभ आरंभ ॥", photo: "/images/story/puja.webp", alt: "Diyas and marigolds at the wedding puja" },
  { id: "haldi", step: "02", hindi: "हल्दी", photo: "/images/story/haldi.webp", alt: "Marigold shower at the haldi ceremony", barPct: 72 },
  { id: "mehndi", step: "03", hindi: "मेहंदी", photo: "/images/story/mehndi.webp", alt: "Mehndi being applied to the bride's hands", barPct: 64 },
  { id: "sangeet", step: "04", hindi: "संगीत", photo: "/images/collage/first-dance.jpg", alt: "First dance at the sangeet" },
  { id: "pheras", step: "05", hindi: "फेरे", photo: "/images/collage/jaimala-red.jpg", alt: "The jaimala moment, red dupatta" },
  { id: "shagun", step: "06", hindi: "शगुन", photo: "/images/story/shagun.webp", alt: "A shagun envelope given by elders' hands", barPct: 68 },
  { id: "reception", step: "07", hindi: "स्वागत", photo: "/images/collage/confetti-celebration.jpg", alt: "Family celebrating under rose petals" },
];

/** Animated wedding-story chapters: scroll and the wedding unfolds.
 *  Ivory & Ink surface; copy comes from the homepage locale catalog. */
export function WeddingStory({ copy }: { copy: HomeCopy }) {
  return (
    <section aria-label={copy.storyTitleA} className="relative overflow-hidden bg-[#FAF7F2]">
      <div className="relative mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <Reveal className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6D1F]">
            {copy.storyEyebrow}
          </p>
          <h2 className="mx-auto mt-4 max-w-3xl text-3xl leading-tight text-[#1A1714] sm:text-5xl">
            {copy.storyTitleA}{" "}
            <span className="italic text-[#5C0A1E]">{copy.storyTitleB}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#5A5348]">
            {copy.storyBody}
          </p>
        </Reveal>

        <div className="story-rail relative mt-16 space-y-20 sm:space-y-28">
          {CHAPTER_META.map((meta, index) => {
            const chapter = copy.chapters[index];
            const flip = index % 2 === 1;
            return (
              <article
                key={meta.id}
                className="relative grid items-center gap-8 md:grid-cols-2 md:gap-14"
              >
                <span className="story-dot" aria-hidden>
                  {meta.step}
                </span>
                <Reveal variant={flip ? "right" : "left"} className={flip ? "md:order-2" : ""}>
                  <div className="story-photo group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={meta.photo} alt={meta.alt} loading="lazy" />
                    <span className="story-photo-shine" aria-hidden />
                    <span className="absolute bottom-4 left-4 rounded-full bg-[#1A1714]/85 px-4 py-1.5 text-xs font-semibold tracking-[0.14em] text-[#FAF7F2] backdrop-blur">
                      {meta.hindi}
                    </span>
                  </div>
                </Reveal>
                <Reveal variant={flip ? "left" : "right"} delay={120} className={flip ? "md:order-1" : ""}>
                  <div className="pl-14 md:pl-0">
                    <p className="font-editorial text-lg italic text-[#8A6D1F]">
                      {copy.storyChapterLabel} {meta.step}
                    </p>
                    <h3 className="mt-2 text-3xl leading-tight text-[#1A1714] sm:text-4xl">
                      {chapter.title}
                    </h3>
                    <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5A5348]">
                      {chapter.body}
                    </p>
                    <WidgetCard title={chapter.widgetTitle}>
                      {meta.barPct ? (
                        <Bar label={chapter.widgetTitle} pct={meta.barPct} value="" />
                      ) : null}
                      <p className="text-sm leading-relaxed text-[#5A5348]">
                        {chapter.widgetBody}
                      </p>
                    </WidgetCard>
                  </div>
                </Reveal>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
