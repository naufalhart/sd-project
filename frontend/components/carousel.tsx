"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

export type Slide = { url: string; alt: string; linkUrl: string | null };

interface CarouselProps {
  slides: Slide[];
}

// Banner beranda. Desktop 3:1 (sama dengan potongan di admin); di HP lebih tinggi (16:9) seperti dijelaskan di halaman admin banner.
export default function Carousel({ slides = [] }: CarouselProps) {
  const images = slides;
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    if (!images || images.length < 2 || paused) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [images, paused]);

  if (!images || images.length === 0) return <HeroFallback />;

  const go = (i: number) => setCurrent((i + images.length) % images.length);

  // geser (swipe) di HP/tablet
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
    setPaused(true);
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchX.current;
    touchX.current = null;
    setPaused(false);
    if (start == null || images.length < 2) return;
    const dx = e.changedTouches[0].clientX - start;
    if (Math.abs(dx) > 40) go(dx < 0 ? current + 1 : current - 1);
  };

  return (
    <section
      className="group relative w-full overflow-hidden bg-cream aspect-video sm:aspect-[3/1]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-roledescription="carousel"
    >
      {images.map((slide, index) => {
        const img = (
          <Image
            src={slide.url}
            alt={slide.alt || `ShintaDewi banner ${index + 1}`}
            fill
            sizes="100vw"
            priority={index === 0}
            className="object-cover"
          />
        );
        return (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === current ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            aria-hidden={index !== current}
          >
            {slide.linkUrl ? (
              <Link
                href={slide.linkUrl}
                className="absolute inset-0"
                {...(slide.linkUrl.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {img}
              </Link>
            ) : (
              img
            )}
          </div>
        );
      })}

      {images.length > 1 && (
        <>
          <button
            onClick={() => go(current - 1)}
            aria-label="Previous slide"
            className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-black/25 text-white backdrop-blur-sm transition hover:bg-white/40 sm:h-10 sm:w-10 [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100"
          >
            <Chevron dir="left" />
          </button>
          <button
            onClick={() => go(current + 1)}
            aria-label="Next slide"
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-black/25 text-white backdrop-blur-sm transition hover:bg-white/40 sm:h-10 sm:w-10 [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100"
          >
            <Chevron dir="right" />
          </button>

          <div className="absolute bottom-3 flex w-full justify-center gap-2 sm:bottom-5">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-[3px] rounded-full transition-all duration-500 ${
                  i === current ? "w-8 bg-white" : "w-4 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d={dir === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
    </svg>
  );
}

/** Tampilan pengganti kalau belum ada banner aktif. */
function HeroFallback() {
  return (
    <section className="bg-cream">
      <div className="mx-auto flex max-w-4xl flex-col items-center px-4 py-20 text-center sm:py-28">
        <p className="ornament text-[11px] uppercase tracking-[0.35em] text-gold-dark">ShintaDewi Batik</p>
        <h1 className="mt-6 font-serif text-5xl font-medium italic text-ink sm:text-7xl">Embracing Elegance</h1>
        <p className="mt-6 max-w-xl text-base text-mocca">
          Modern batik and kebaya, made for the moments you will always remember.
        </p>
        <Link
          href="/products"
          className="mt-10 inline-block border border-ink px-10 py-3 text-xs uppercase tracking-[0.25em] text-ink transition hover:bg-ink hover:text-ivory"
        >
          Explore the collection
        </Link>
      </div>
    </section>
  );
}
