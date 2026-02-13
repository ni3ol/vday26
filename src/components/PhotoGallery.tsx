"use client";

import { useState, useEffect, useCallback } from "react";

const PHOTOS = [
  { src: "/photo-2.png", caption: "Golden hour kisses" },
  { src: "/photo-1.png", caption: "Snow day adventures" },
  { src: "/photo-3.png", caption: "Garden strolls" },
  { src: "/photo-4.png", caption: "City lights together" },
  { src: "/photo-5.png", caption: "Lakeside moments" },
  { src: "/photo-7.png", caption: "Mountain tops" },
  { src: "/photo-6.png", caption: "Rain or shine" },
];

export default function PhotoGallery() {
  const [current, setCurrent] = useState(0);
  const [fade, setFade] = useState(true);

  const goTo = useCallback((idx: number) => {
    setFade(false);
    setTimeout(() => {
      setCurrent(idx);
      setFade(true);
    }, 300);
  }, []);

  const next = useCallback(() => {
    goTo((current + 1) % PHOTOS.length);
  }, [current, goTo]);

  const prev = useCallback(() => {
    goTo((current - 1 + PHOTOS.length) % PHOTOS.length);
  }, [current, goTo]);

  /* auto-advance every 5s */
  useEffect(() => {
    const timer = setInterval(() => {
      goTo((current + 1) % PHOTOS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [current, goTo]);

  return (
    <div className="w-full">
      <div className="relative aspect-4/3 rounded-xl sm:rounded-2xl overflow-hidden shadow-lg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={PHOTOS[current].src}
          alt={PHOTOS[current].caption}
          className={`
            w-full h-full object-cover transition-opacity duration-300
            ${fade ? "opacity-100" : "opacity-0"}
          `}
        />

        {/* Caption */}
        <div className="absolute bottom-0 inset-x-0 bg-linear-to-t from-black/50 to-transparent p-3 sm:p-4 pt-8">
          <p
            className={`
              font-cursive text-white text-sm sm:text-base md:text-lg text-center drop-shadow-lg
              transition-opacity duration-300
              ${fade ? "opacity-100" : "opacity-0"}
            `}
          >
            {PHOTOS[current].caption}
          </p>
        </div>

        {/* Nav arrows */}
        <button
          onClick={prev}
          className="absolute left-1.5 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/50 transition-colors"
          aria-label="Previous photo"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5}>
            <path d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          onClick={next}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/50 transition-colors"
          aria-label="Next photo"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5}>
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Dots */}
        <div className="absolute bottom-10 sm:bottom-12 inset-x-0 flex justify-center gap-1 sm:gap-1.5">
          {PHOTOS.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`
                w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-all duration-300
                ${i === current ? "bg-white w-3 sm:w-4" : "bg-white/50 hover:bg-white/75"}
              `}
              aria-label={`Go to photo ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
