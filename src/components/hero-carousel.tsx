"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type Slide = {
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  emoji: string;
  gradient: string;
  accent: string;
};

const slides: Slide[] = [
  {
    eyebrow: "Mega Tech Fest",
    title: "Up to 40% off smartphones, tablets & audio",
    subtitle: "Official warranty. EMI available on selected banks.",
    cta: "Shop electronics",
    href: "/c/electronics",
    emoji: "📱",
    gradient: "from-[#241046] via-[#43217a] to-[#7c3aed]",
    accent: "text-fuchsia-200",
  },
  {
    eyebrow: "Fashion Week",
    title: "Fresh fits from ৳499 — wear the season",
    subtitle: "New arrivals every Thursday from local boutiques.",
    cta: "Shop fashion",
    href: "/c/fashion",
    emoji: "👗",
    gradient: "from-[#4a0d2c] via-[#9d174d] to-[#fb7185]",
    accent: "text-rose-100",
  },
  {
    eyebrow: "Everyday Essentials",
    title: "Free delivery on orders over ৳1,000",
    subtitle: "Groceries, home and baby care delivered in 24–48 hours.",
    cta: "Shop groceries",
    href: "/c/groceries",
    emoji: "🛒",
    gradient: "from-[#052e2b] via-[#065f46] to-[#10b981]",
    accent: "text-emerald-100",
  },
];

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback((direction: number) => {
    setIndex((current) => (current + direction + slides.length) % slides.length);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => go(1), 5500);
    return () => clearInterval(timer);
  }, [go, paused]);

  return (
    <div
      className="group relative overflow-hidden rounded-xl shadow-card"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-[220px] sm:h-[300px] lg:h-[340px]">
        {slides.map((slide, i) => (
          <Link
            key={slide.eyebrow}
            href={slide.href}
            aria-hidden={i !== index}
            tabIndex={i === index ? 0 : -1}
            className={cn(
              "absolute inset-0 flex items-center bg-gradient-to-br p-5 transition-opacity duration-500 sm:p-8",
              slide.gradient,
              i === index ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <div className="relative z-10 max-w-[62%]">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur",
                  slide.accent,
                )}
              >
                <Sparkles className="h-3 w-3" /> {slide.eyebrow}
              </span>
              <h2 className="mt-3 text-xl font-extrabold leading-tight text-white sm:text-3xl lg:text-[2.1rem]">
                {slide.title}
              </h2>
              <p className="mt-2 hidden text-sm text-white/75 sm:block">{slide.subtitle}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-white px-3.5 py-2 text-xs font-bold text-ink shadow-sm transition group-hover:gap-2.5 sm:text-sm">
                {slide.cta} <ArrowRight className="h-4 w-4" />
              </span>
            </div>
            <div className="pointer-events-none absolute -right-4 bottom-0 select-none text-[9rem] leading-none opacity-90 drop-shadow-2xl sm:text-[13rem]">
              {slide.emoji}
            </div>
            <div className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
          </Link>
        ))}
      </div>

      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Previous slide"
        className="absolute left-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/25 text-white opacity-0 backdrop-blur transition hover:bg-black/40 group-hover:opacity-100 sm:flex"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Next slide"
        className="absolute right-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/25 text-white opacity-0 backdrop-blur transition hover:bg-black/40 group-hover:opacity-100 sm:flex"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <div className="absolute bottom-3 left-5 z-20 flex items-center gap-1.5">
        {slides.map((slide, i) => (
          <button
            key={slide.eyebrow}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={cn(
              "h-1.5 rounded-full transition-all",
              i === index ? "w-6 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80",
            )}
          />
        ))}
      </div>
    </div>
  );
}
