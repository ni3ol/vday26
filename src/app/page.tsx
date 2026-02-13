"use client";

import { useState, useRef, useEffect } from "react";
import Crossword from "@/components/Crossword";
import PhotoGallery from "@/components/PhotoGallery";
import FloatingHearts from "@/components/FloatingHearts";

export default function Home() {
  const [isOpen, setIsOpen] = useState(false);
  const [frontGone, setFrontGone] = useState(false);
  const [insideVisible, setInsideVisible] = useState(false);
  const [noAttempts, setNoAttempts] = useState(0);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [showError, setShowError] = useState(false);
  const lastNo = useRef(0);

  /* After YES is clicked, sequence the animation */
  useEffect(() => {
    if (!isOpen) return;
    /* front fades out over 600ms, then unmount it */
    const t1 = setTimeout(() => setFrontGone(true), 700);
    /* inside fades in after a small overlap */
    const t2 = setTimeout(() => setInsideVisible(true), 400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isOpen]);

  const handleNo = () => {
    /* debounce so hover + click don't double-fire */
    const now = Date.now();
    if (now - lastNo.current < 350) return;
    lastNo.current = now;

    const a = noAttempts + 1;
    setNoAttempts(a);

    if (a >= 5) {
      setShowError(true);
      setNoPos({ x: 9999, y: 0 });
      return;
    }

    /* random position — gets wilder each attempt */
    const range = 80 + a * 40;
    const x = (Math.random() - 0.5) * range * 2;
    const y = (Math.random() - 0.5) * range;
    setNoPos({ x, y });

    if (a >= 3) setShowError(true);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <FloatingHearts />

      {/* ================================================================ */}
      {/*  CARD FRONT                                                      */}
      {/* ================================================================ */}
      {!frontGone && (
        <div
          className="fixed inset-0 z-20 flex items-center justify-center p-4"
          style={{
            transition: "opacity 0.6s ease-out, transform 0.6s ease-out",
            opacity: isOpen ? 0 : 1,
            transform: isOpen
              ? "perspective(1000px) rotateY(-20deg) scale(0.9)"
              : "none",
          }}
        >
          <div className="relative bg-white rounded-3xl shadow-2xl shadow-rose-300/40 p-8 sm:p-12 md:p-16 max-w-sm sm:max-w-md w-full text-center overflow-visible">
            {/* Decorative hearts */}
            <span className="absolute top-4 left-4 sm:top-6 sm:left-6 text-2xl sm:text-4xl select-none opacity-80">
              ❤️
            </span>
            <span className="absolute top-6 right-4 sm:top-4 sm:right-8 text-xl sm:text-3xl select-none opacity-80">
              ❤️
            </span>
            <span className="absolute bottom-20 left-5 sm:bottom-24 sm:left-6 text-xl sm:text-3xl select-none opacity-80">
              ❤️
            </span>
            <span className="absolute bottom-20 right-4 sm:bottom-24 sm:right-6 text-lg sm:text-2xl select-none opacity-80">
              ❤️
            </span>

            <h1 className="font-cursive text-[2rem] sm:text-4xl md:text-5xl text-rose-800 leading-snug mb-4 sm:mb-6 mt-2 sm:mt-4">
              Will you be my Valentine?
            </h1>

            <p className="font-cursive text-2xl sm:text-3xl text-rose-400 mb-8 sm:mb-10">
              ???
            </p>

            {/* Buttons */}
            <div
              className="flex justify-center gap-14 sm:gap-20 mb-6 relative"
              style={{ minHeight: "90px" }}
            >
              {/* YES */}
              <button
                onClick={() => setIsOpen(true)}
                className="group flex flex-col items-center gap-2 z-10"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 border-[3px] border-rose-800 rounded-lg flex items-center justify-center group-hover:bg-rose-50 group-active:bg-rose-100 transition-colors">
                  <svg
                    className="w-6 h-6 sm:w-7 sm:h-7 text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-rose-800 font-bold text-lg sm:text-xl tracking-wide">
                  YES
                </span>
              </button>

              {/* NO — runs away! */}
              <button
                onMouseEnter={handleNo}
                onClick={handleNo}
                className="flex flex-col items-center gap-2 transition-all duration-300 ease-out z-10"
                style={{
                  transform: `translate(${noPos.x}px, ${noPos.y}px)`,
                  visibility: noAttempts >= 5 ? "hidden" : "visible",
                }}
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 border-[3px] border-rose-800 rounded-lg flex items-center justify-center hover:bg-rose-50 transition-colors" />
                <span className="text-rose-800 font-bold text-lg sm:text-xl tracking-wide">
                  NO
                </span>
              </button>
            </div>

            {/* Error message */}
            <div className="h-8">
              {showError && (
                <p className="font-cursive text-lg sm:text-xl text-rose-600 animate-bounce">
                  Not an option!
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/*  CARD INSIDE                                                     */}
      {/* ================================================================ */}
      <div
        className="relative z-10 min-h-screen"
        style={{
          transition: "opacity 0.8s ease-in-out",
          opacity: insideVisible ? 1 : 0,
          pointerEvents: insideVisible ? "auto" : "none",
        }}
      >
        <div className="flex flex-col items-center px-3 sm:px-6 py-8 sm:py-12 gap-6 sm:gap-10">
          {/* Header */}
          <header className="text-center animate-fade-in-up">
            <h1 className="font-cursive text-3xl sm:text-5xl md:text-6xl text-rose-600 mb-2 drop-shadow-sm">
              Happy Valentine&apos;s Day
            </h1>
            <p className="font-cursive text-lg sm:text-2xl text-rose-400">
              To my Jaculu
            </p>
          </header>

          {/* Two panels — photos left, crossword right */}
          <div
            className="w-full max-w-6xl flex flex-col lg:flex-row gap-4 sm:gap-6 animate-fade-in-up"
            style={{ animationDelay: "0.2s" }}
          >
            {/* Left: Photos */}
            <div className="lg:w-1/2 bg-white/60 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-3 sm:p-5 md:p-6 shadow-lg shadow-rose-200/30 border border-rose-100">
              <h2 className="font-cursive text-xl sm:text-2xl md:text-3xl text-rose-500 text-center mb-3 sm:mb-5">
                Our Adventures
              </h2>
              <PhotoGallery />
            </div>

            {/* Right: Crossword */}
            <div className="lg:w-1/2 bg-white/60 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-3 sm:p-5 md:p-6 shadow-lg shadow-rose-200/30 border border-rose-100">
              <h2 className="font-cursive text-xl sm:text-2xl md:text-3xl text-rose-500 text-center mb-3 sm:mb-5">
                A Little Puzzle For You
              </h2>
              <Crossword />
            </div>
          </div>

          {/* Footer */}
          <footer
            className="text-center pb-6 animate-fade-in-up"
            style={{ animationDelay: "0.4s" }}
          >
            <p className="font-cursive text-xl sm:text-2xl text-rose-400">
              Forever &amp; always yours
            </p>
            <p className="text-rose-300 text-xs sm:text-sm mt-2">
              Made with &#9829; just for you
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
