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

export default function HeartReveal() {
  const [isOpen, setIsOpen] = useState(false);
  const [current, setCurrent] = useState(0);
  const [fade, setFade] = useState(true);

  const goTo = useCallback(
    (idx: number) => {
      setFade(false);
      setTimeout(() => {
        setCurrent(idx);
        setFade(true);
      }, 300);
    },
    []
  );

  const next = useCallback(() => {
    goTo((current + 1) % PHOTOS.length);
  }, [current, goTo]);

  const prev = useCallback(() => {
    goTo((current - 1 + PHOTOS.length) % PHOTOS.length);
  }, [current, goTo]);

  /* auto-advance every 5s when open */
  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => {
      goTo((current + 1) % PHOTOS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isOpen, current, goTo]);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Heart / Slideshow container */}
      <div className="relative w-72 h-72 sm:w-80 sm:h-80 md:w-96 md:h-96">
        {/* Pulsing heart */}
        <div
          className={`
            absolute inset-0 flex items-center justify-center cursor-pointer
            transition-all duration-700 ease-out
            ${isOpen ? "scale-[1.6] opacity-0 pointer-events-none" : "scale-100 opacity-100"}
          `}
          onClick={() => setIsOpen(true)}
        >
          <svg
            viewBox="0 0 24 24"
            className={`w-full h-full drop-shadow-xl ${!isOpen ? "animate-heartbeat" : ""}`}
            style={{ filter: "drop-shadow(0 8px 24px rgba(225, 29, 72, 0.35))" }}
          >
            <defs>
              <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="50%" stopColor="#e11d48" />
                <stop offset="100%" stopColor="#be123c" />
              </linearGradient>
            </defs>
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              fill="url(#heartGrad)"
            />
          </svg>
          <span className="absolute font-cursive text-white text-2xl sm:text-3xl drop-shadow-lg select-none">
            Click me!
          </span>
        </div>

        {/* Photo slideshow */}
        <div
          className={`
            absolute inset-0 flex items-center justify-center
            transition-all duration-700 ease-out
            ${isOpen ? "scale-100 opacity-100 delay-300" : "scale-50 opacity-0 pointer-events-none"}
          `}
        >
          <div
            className="relative w-full h-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border-3 sm:border-4 border-rose-200"
            style={{ boxShadow: "0 20px 60px -15px rgba(225, 29, 72, 0.3)" }}
          >
            {/* Current photo */}
            {isOpen && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={PHOTOS[current].src}
                alt={PHOTOS[current].caption}
                className={`
                  w-full h-full object-cover transition-opacity duration-300
                  ${fade ? "opacity-100" : "opacity-0"}
                `}
              />
            )}

            {/* Caption overlay */}
            <div className="absolute bottom-0 inset-x-0 bg-linear-to-t from-black/50 to-transparent p-3 sm:p-4 pt-8 sm:pt-10">
              <p
                className={`
                  font-cursive text-white text-base sm:text-lg md:text-xl text-center drop-shadow-lg
                  transition-opacity duration-300
                  ${fade ? "opacity-100" : "opacity-0"}
                `}
              >
                {PHOTOS[current].caption}
              </p>
            </div>

            {/* Nav arrows */}
            <button
              onClick={(e) => { e.stopPropagation(); prev(); }}
              className="absolute left-1.5 sm:left-2 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/50 transition-colors"
              aria-label="Previous photo"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <path d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); next(); }}
              className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/50 transition-colors"
              aria-label="Next photo"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* Dots */}
            <div className="absolute bottom-11 sm:bottom-14 inset-x-0 flex justify-center gap-1 sm:gap-1.5">
              {PHOTOS.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); goTo(i); }}
                  className={`
                    w-2 h-2 rounded-full transition-all duration-300
                    ${i === current ? "bg-white w-4" : "bg-white/50 hover:bg-white/75"}
                  `}
                  aria-label={`Go to photo ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="h-12 flex items-center justify-center">
        {isOpen ? (
          <p className="font-cursive text-lg sm:text-2xl text-rose-500 animate-fade-in-up">
            Every moment with you is my favourite
          </p>
        ) : (
          <p className="font-cursive text-lg sm:text-xl text-rose-300 animate-pulse">
            Tap the heart...
          </p>
        )}
      </div>
    </div>
  );
}
