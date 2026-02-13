"use client";

import { useState, useRef, useCallback } from "react";

/* ------------------------------------------------------------------ */
/*  Crossword data                                                     */
/* ------------------------------------------------------------------ */

interface WordDef {
  word: string;
  clue: string;
  row: number;
  col: number;
  direction: "across" | "down";
  number: number;
}

/*
  Grid layout (7 × 8):

       c0  c1  c2  c3  c4  c5  c6  c7
  r0:   .   .   .   .   H   .   .   .      ← 1-Down: HAMMOCK
  r1:   .   S   .   .   A   .   D   .      ← 2-Down: SUDO  |  3-Down: DERRY
  r2:   Z   U   S   A   M   M   E   N      ← 4-Across: ZUSAMMEN  |  5-Down: SEVEN
  r3:   .   D   E   .   M   .   R   .
  r4:   .   O   V   B   O   S   R   .      ← 6-Across: BOS
  r5:   .   .   E   .   C   .   Y   .
  r6:   .   .   N   .   K   .   .   .

  Intersections:
    (2,1) U — ZUSAMMEN ∩ SUDO
    (2,2) S — ZUSAMMEN ∩ SEVEN
    (2,4) M — ZUSAMMEN ∩ HAMMOCK
    (2,6) E — ZUSAMMEN ∩ DERRY
    (4,4) O — HAMMOCK ∩ BOS
*/

const WORDS: WordDef[] = [
  { word: "HAMMOCK", clue: "Favourite memory from living at the cottage", row: 0, col: 4, direction: "down", number: 1 },
  { word: "SUDO", clue: "Our secret word", row: 1, col: 1, direction: "down", number: 2 },
  { word: "DERRY", clue: "3rd street we lived on together", row: 1, col: 6, direction: "down", number: 3 },
  { word: "ZUSAMMEN", clue: "Wir sind immer ___", row: 2, col: 0, direction: "across", number: 4 },
  { word: "SEVEN", clue: "How many years have we been together", row: 2, col: 2, direction: "down", number: 5 },
  { word: "BOS", clue: "Park where we got engaged", row: 4, col: 3, direction: "across", number: 6 },
];

const ROWS = 7;
const COLS = 8;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function cellsOf(w: WordDef) {
  return Array.from({ length: w.word.length }, (_, i) => ({
    r: w.direction === "down" ? w.row + i : w.row,
    c: w.direction === "across" ? w.col + i : w.col,
  }));
}

function buildSolution() {
  const grid: (string | null)[][] = Array.from({ length: ROWS }, () =>
    Array(COLS).fill(null)
  );
  const nums: (number | null)[][] = Array.from({ length: ROWS }, () =>
    Array(COLS).fill(null)
  );
  for (const w of WORDS) {
    cellsOf(w).forEach((cell, i) => {
      grid[cell.r][cell.c] = w.word[i];
    });
    if (nums[w.row][w.col] === null) nums[w.row][w.col] = w.number;
  }
  return { grid, nums };
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function Crossword() {
  const { grid: solution, nums } = buildSolution();

  const [grid, setGrid] = useState<string[][]>(() =>
    Array.from({ length: ROWS }, () => Array(COLS).fill(""))
  );
  const [wordIdx, setWordIdx] = useState<number | null>(null);
  const [cell, setCell] = useState<{ r: number; c: number } | null>(null);
  const [solved, setSolved] = useState(false);

  const refs = useRef<(HTMLInputElement | null)[][]>(
    Array.from({ length: ROWS }, () => Array(COLS).fill(null))
  );

  /* active-word highlight set */
  const activeSet = useCallback((): Set<string> => {
    if (wordIdx === null) return new Set();
    return new Set(cellsOf(WORDS[wordIdx]).map((c) => `${c.r},${c.c}`));
  }, [wordIdx]);

  /* per-word completion */
  const wordDone = useCallback(
    (idx: number, g: string[][]) => {
      const w = WORDS[idx];
      return cellsOf(w).every((c, i) => g[c.r][c.c] === w.word[i]);
    },
    []
  );

  const doneSet = useCallback(
    (g: string[][]): Set<string> => {
      const s = new Set<string>();
      WORDS.forEach((w, i) => {
        if (wordDone(i, g))
          cellsOf(w).forEach((c) => s.add(`${c.r},${c.c}`));
      });
      return s;
    },
    [wordDone]
  );

  /* find words that pass through a cell */
  const wordsAt = (r: number, c: number) =>
    WORDS.reduce<number[]>((acc, w, i) => {
      if (cellsOf(w).some((p) => p.r === r && p.c === c)) acc.push(i);
      return acc;
    }, []);

  /* ---- event handlers ---- */

  const focusCell = (r: number, c: number) => refs.current[r]?.[c]?.focus();

  const selectWord = (idx: number) => {
    const w = WORDS[idx];
    setWordIdx(idx);
    setCell({ r: w.row, c: w.col });
    focusCell(w.row, w.col);
  };

  /* Click on cell div — toggles word direction at intersections */
  const handleClick = (r: number, c: number) => {
    if (!solution[r][c] || solved) return;
    setCell({ r, c });
    const hits = wordsAt(r, c);
    if (hits.length === 0) return;
    if (wordIdx !== null && hits.includes(wordIdx)) {
      setWordIdx(hits[(hits.indexOf(wordIdx) + 1) % hits.length]);
    } else {
      setWordIdx(hits[0]);
    }
    focusCell(r, c);
  };

  /* Focus on input — does NOT toggle, just updates active cell.
     This is important so auto-advance doesn't switch word direction
     when landing on an intersection cell. */
  const handleFocus = (r: number, c: number) => {
    if (!solution[r][c] || solved) return;
    setCell({ r, c });
    const hits = wordsAt(r, c);
    if (wordIdx === null || !hits.includes(wordIdx)) {
      if (hits.length > 0) setWordIdx(hits[0]);
    }
  };

  const handleInput = (r: number, c: number, value: string) => {
    if (!solution[r][c] || solved) return;
    const letter = value.toUpperCase().replace(/[^A-Z]/g, "").slice(-1);
    const next = grid.map((row) => [...row]);
    next[r][c] = letter;
    setGrid(next);

    /* check win */
    if (
      solution.every((row, ri) =>
        row.every((ch, ci) => ch === null || next[ri][ci] === ch)
      )
    ) {
      setSolved(true);
      return;
    }

    /* auto-advance within current word */
    if (letter && wordIdx !== null) {
      const cells = cellsOf(WORDS[wordIdx]);
      const pos = cells.findIndex((p) => p.r === r && p.c === c);
      if (pos >= 0 && pos < cells.length - 1) {
        const n = cells[pos + 1];
        setCell({ r: n.r, c: n.c });
        focusCell(n.r, n.c);
      }
    }
  };

  const handleKey = (r: number, c: number, e: React.KeyboardEvent) => {
    if (solved) return;
    if (e.key === "Backspace" && grid[r][c] === "" && wordIdx !== null) {
      e.preventDefault();
      const cells = cellsOf(WORDS[wordIdx]);
      const pos = cells.findIndex((p) => p.r === r && p.c === c);
      if (pos > 0) {
        const prev = cells[pos - 1];
        const next = grid.map((row) => [...row]);
        next[prev.r][prev.c] = "";
        setGrid(next);
        setCell({ r: prev.r, c: prev.c });
        focusCell(prev.r, prev.c);
      }
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const step = e.shiftKey ? WORDS.length - 1 : 1;
      const next = ((wordIdx ?? 0) + step) % WORDS.length;
      selectWord(next);
    }
  };

  /* ---- derived state ---- */
  const active = activeSet();
  const done = doneSet(grid);
  const acrossClues = WORDS.filter((w) => w.direction === "across");
  const downClues = WORDS.filter((w) => w.direction === "down");

  /* ---- render ---- */
  return (
    <div className="w-full">
      {/* Celebration */}
      {solved && (
        <div className="text-center mb-8 animate-fade-in-up">
          <p className="font-cursive text-3xl sm:text-4xl text-rose-600 animate-gentle-bounce">
            You solved it!
          </p>
          <p className="font-cursive text-xl text-rose-400 mt-2">
            You&apos;re as clever as you are handsome
          </p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 lg:gap-8 items-center sm:items-start justify-center">
        {/* ---- Grid ---- */}
        <div
          className="grid gap-0 shrink-0"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: ROWS }, (_, r) =>
            Array.from({ length: COLS }, (_, c) => {
              const isCell = solution[r][c] !== null;
              const isCur = cell?.r === r && cell?.c === c;
              const inWord = active.has(`${r},${c}`);
              const isDone = done.has(`${r},${c}`);
              const num = nums[r][c];

              return (
                <div
                  key={`${r}-${c}`}
                  className={`
                    relative w-9 h-9 sm:w-11 sm:h-11 md:w-12 md:h-12 border transition-all duration-150
                    ${!isCell ? "border-transparent" : ""}
                    ${isCell && !isCur && !inWord && !isDone ? "bg-white/90 border-rose-200 hover:border-rose-300" : ""}
                    ${isCur ? "bg-rose-200 border-rose-500 ring-2 ring-rose-400 z-10" : ""}
                    ${inWord && !isCur ? "bg-rose-50 border-rose-300" : ""}
                    ${isDone && !isCur && !inWord ? "bg-emerald-50 border-emerald-300" : ""}
                    ${isCell ? "cursor-pointer" : ""}
                  `}
                  onClick={() => handleClick(r, c)}
                >
                  {num !== null && (
                    <span className="absolute top-px left-0.5 sm:left-1 text-[8px] sm:text-[10px] font-bold text-rose-400 leading-none select-none pointer-events-none">
                      {num}
                    </span>
                  )}
                  {isCell && (
                    <input
                      ref={(el) => {
                        if (refs.current[r]) refs.current[r][c] = el;
                      }}
                      type="text"
                      maxLength={2}
                      value={grid[r][c]}
                      onChange={(e) => handleInput(r, c, e.target.value)}
                      onKeyDown={(e) => handleKey(r, c, e)}
                      onFocus={() => handleFocus(r, c)}
                      className={`
                        w-full h-full text-center text-sm sm:text-base md:text-lg font-bold uppercase
                        bg-transparent outline-none caret-rose-400 select-none
                        ${isDone ? "text-emerald-700" : "text-rose-800"}
                        ${solved ? "text-rose-600!" : ""}
                      `}
                      readOnly={solved}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* ---- Clues ---- */}
        <div className="flex flex-row sm:flex-row lg:flex-col gap-4 sm:gap-6 text-left w-full lg:w-auto lg:max-w-xs">
          {/* Across */}
          <div className="flex-1 min-w-0">
            <h3 className="font-cursive text-lg sm:text-xl text-rose-600 mb-1.5 sm:mb-2">Across</h3>
            <ul className="space-y-0.5 sm:space-y-1">
              {acrossClues.map((w) => {
                const i = WORDS.indexOf(w);
                const sel = wordIdx === i;
                const complete = wordDone(i, grid);
                return (
                  <li
                    key={`${w.number}a`}
                    className={`
                      text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg cursor-pointer transition-all duration-200
                      ${sel ? "bg-rose-100 text-rose-800 shadow-sm" : "text-rose-600 hover:bg-rose-50"}
                      ${complete && !sel ? "line-through opacity-50" : ""}
                    `}
                    onClick={() => selectWord(i)}
                  >
                    <span className="font-bold">{w.number}.</span> {w.clue}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Down */}
          <div className="flex-1 min-w-0">
            <h3 className="font-cursive text-lg sm:text-xl text-rose-600 mb-1.5 sm:mb-2">Down</h3>
            <ul className="space-y-0.5 sm:space-y-1">
              {downClues.map((w) => {
                const i = WORDS.indexOf(w);
                const sel = wordIdx === i;
                const complete = wordDone(i, grid);
                return (
                  <li
                    key={`${w.number}d`}
                    className={`
                      text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg cursor-pointer transition-all duration-200
                      ${sel ? "bg-rose-100 text-rose-800 shadow-sm" : "text-rose-600 hover:bg-rose-50"}
                      ${complete && !sel ? "line-through opacity-50" : ""}
                    `}
                    onClick={() => selectWord(i)}
                  >
                    <span className="font-bold">{w.number}.</span> {w.clue}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
