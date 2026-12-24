'use client';

import { useEffect, useRef } from 'react';

/** Takes the form's place, so the number stays on screen until it is read. */
export function MessageReceived({ number, onAgain }: { number: string; onAgain: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);

  // The form it replaced had the focus; a screen reader hears the result.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'center' });
  }, []);

  return (
    <section className="card message-received">
      <div className="body">
        <div className="received-mark" aria-hidden="true">✓</div>
        <h2 ref={heading} tabIndex={-1}>Message received</h2>
        <p>
          Your message number is <strong id="messageNumber">{number}</strong>
        </p>
        <p>Please keep it. Tell us this number if you call or write to us about the same question.</p>
        <button className="secondary" type="button" onClick={onAgain}>Send another message</button>
      </div>
    </section>
  );
}
