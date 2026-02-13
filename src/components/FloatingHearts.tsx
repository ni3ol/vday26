"use client";

import { useState, useEffect } from "react";

interface Heart {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  symbol: string;
}

const SYMBOLS = ["♥", "♥", "♥", "❤", "💕", "♥", "✦"];

export default function FloatingHearts() {
  const [hearts, setHearts] = useState<Heart[]>([]);

  useEffect(() => {
    setHearts(
      Array.from({ length: 25 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        size: 8 + Math.random() * 22,
        duration: 12 + Math.random() * 18,
        delay: Math.random() * 25,
        opacity: 0.06 + Math.random() * 0.14,
        symbol: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
      }))
    );
  }, []);

  if (hearts.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {hearts.map((heart) => (
        <div
          key={heart.id}
          className="absolute bottom-0 animate-float-up text-rose-400"
          style={
            {
              left: heart.left,
              fontSize: `${heart.size}px`,
              "--float-duration": `${heart.duration}s`,
              "--float-delay": `${heart.delay}s`,
              "--heart-opacity": heart.opacity,
            } as React.CSSProperties
          }
        >
          {heart.symbol}
        </div>
      ))}
    </div>
  );
}
