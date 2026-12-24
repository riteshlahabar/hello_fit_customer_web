'use client';

import { useState } from 'react';
import type { Faq } from '@/data/help-faq';

/** One question. A real button, so Enter and Space open it too. */
export function FaqItem({ faq }: { faq: Faq }) {
  const [open, setOpen] = useState(false);
  const answerId = `answer-${faq.id}`;

  return (
    <div className={open ? 'faq open' : 'faq'}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={answerId}
        onClick={() => setOpen((was) => !was)}
      >
        <span>{faq.question}</span>
        <span aria-hidden="true">＋</span>
      </button>
      <div className="answer" id={answerId}>{faq.answer}</div>
    </div>
  );
}
