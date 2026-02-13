# AGENTS.md — Valentines Project

## Project Overview
Next.js 15 + TypeScript + Tailwind v4 Valentine's Day card website.

## Architecture
- **Card front** (`page.tsx`): "Will you be my Valentine?" with YES/NO buttons. NO runs away on hover/click. YES opens the card.
- **Card inside** (`page.tsx`): Header + two panels (photos left, crossword right on desktop; stacked on mobile) + footer.
- **Components**: `FloatingHearts`, `PhotoGallery`, `Crossword` (+ legacy `HeartReveal` — no longer used).

## Lessons Learned

### CSS Animations vs Inline Styles in React
- Tailwind v4 custom `@keyframes` + utility classes (e.g. `.animate-card-flip-out`) defined in `globals.css` **did not reliably trigger** when toggled via React className changes. The `animation-fill-mode: forwards` wasn't persisting the final state.
- **Solution**: Use inline `style` prop with `transition` for state-driven transitions. Use `useEffect` + `setTimeout` to sequence multi-step animations (front out → inside in) and unmount elements after animation completes.

### Tailwind v4 Specifics
- `!important` syntax is `text-rose-600!` (trailing bang), not `!text-rose-600`.
- `aspect-[4/3]` can be simplified to `aspect-4/3`.
- `@theme inline` block is where custom fonts/colors go.
- `bg-linear-to-t` replaces `bg-gradient-to-t`.

### Crossword Component
- `handleClick` (on cell div) toggles word direction at intersections.
- `handleFocus` (on input) does NOT toggle — prevents auto-advance from switching directions.

### Photo Gallery
- Photos are in `/public/photo-1.png` through `/photo-7.png`.
- Auto-advances every 5s with crossfade transition.
- `onError` on `<img>` only reliable when the element is mounted after the handler is attached.

### Port Conflicts
- If `npm run dev` fails with port in use, kill the old process and remove `.next/dev/lock`.
