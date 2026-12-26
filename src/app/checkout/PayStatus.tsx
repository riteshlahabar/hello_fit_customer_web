'use client';

// What the payment is doing, or why it stopped, under the Pay button that was
// pressed. There are two of them, a whole phone screen apart, and the text
// stood only under the first (26-12-2026).

import { useEffect, useRef } from 'react';

export function PayStatus({ text, failed }: { text: string | null; failed: boolean }) {
  const line = useRef<HTMLParagraphElement>(null);

  // The button can be the last thing on the screen, its text just below it.
  useEffect(() => {
    if (text) line.current?.scrollIntoView({ block: 'nearest' });
  }, [text]);

  if (!text) return null;

  return (
    <p ref={line} className={`pay-status${failed ? ' failed' : ''}`} role={failed ? 'alert' : 'status'}>
      {text}
    </p>
  );
}
