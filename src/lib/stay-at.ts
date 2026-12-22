/**
 * Brings `element` to the top and keeps it there while the page around it is
 * still loading: content arriving above would push it out of view. Ends when
 * the visitor touches the page, or after three seconds. Returns the clean-up.
 */
export function stayAt(element: HTMLElement): () => void {
  const watch = new ResizeObserver(() => element.scrollIntoView({ behavior: 'instant' }));
  const stop = () => {
    watch.disconnect();
    clearTimeout(timer);
    for (const type of EVENTS) window.removeEventListener(type, stop);
  };
  const timer = setTimeout(stop, 3000);
  for (const type of EVENTS) window.addEventListener(type, stop, { passive: true });
  watch.observe(document.body);
  return stop;
}

const EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
