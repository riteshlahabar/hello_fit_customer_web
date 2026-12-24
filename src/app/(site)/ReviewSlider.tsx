'use client';

// A native horizontal scroller with scroll snap. The cards arrive as children,
// already rendered on the server, and the CSS alone decides how many fit and
// whether the arrows are needed, so nothing moves when this loads.

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

const SLIDE_EVERY_MS = 5000;
/** Three cards fit on a desktop, so only more than three slide by themselves. */
const VISIBLE = 3;
/** How long a smooth scroll takes; a second click inside it counts on. */
const SCROLL_MS = 1000;

const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function ReviewSlider({ count, children }: { count: number; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const aim = useRef({ index: 0, until: 0 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);

  /** One card on or back; past either end it goes round to the other. */
  const slide = useCallback((by: 1 | -1) => {
    const list = track.current;
    const [first, second] = list ? Array.from(list.children) as HTMLElement[] : [];
    if (!list || !second) return;

    const step = second.offsetLeft - first.offsetLeft;
    const last = Math.round((list.scrollWidth - list.clientWidth) / step);
    if (last < 1) return;

    const now = performance.now();
    const from = now < aim.current.until ? aim.current.index : Math.round(list.scrollLeft / step);
    const next = from + by;
    const index = next > last ? 0 : next < 0 ? last : next;

    aim.current = { index, until: now + SCROLL_MS };
    list.scrollTo({ left: index * step, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, []);

  const paused = hovered || focused || touched || count <= VISIBLE;

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !reducedMotion()) slide(1);
    }, SLIDE_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [paused, slide]);

  return (
    <div
      className="review-slider"
      data-count={count > VISIBLE ? 'many' : count}
      role="group"
      aria-label="Customer reviews"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={(e) => e.pointerType !== 'mouse' && setTouched(true)}
      // Only keyboard focus: a mouse click also focuses the arrow, and would
      // keep the slider still long after the mouse has left.
      onFocus={(e) => setFocused(e.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
    >
      <ul className="review-track" ref={track}>
        {children}
      </ul>
      <div className="review-arrows">
        <button type="button" aria-label="Previous review" onClick={() => slide(-1)}>
          ←
        </button>
        <button type="button" aria-label="Next review" onClick={() => slide(1)}>
          →
        </button>
      </div>
    </div>
  );
}
