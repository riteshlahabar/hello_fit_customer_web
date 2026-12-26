'use client';

// The health answers for the booking being made.
//
// **`sessionStorage`, never the URL and never `localStorage`.** They are
// medical facts: a link gets shared, logged and kept in history, and
// `localStorage` would leave them on a shared computer. They go when the tab
// closes, when the customer signs out and when the booking is confirmed.
//
// A login that expires on its own keeps them, so the customer does not answer
// twice. `owned-storage` ties them to that customer: nobody else can read
// them, and they are deleted when somebody else signs in.

import { useMemo } from 'react';
import type { AnswerValues, QuestionAnswer } from './answer-rules';
import { keepOnlyFor, readOwned, removeOwned, useOwned, writeOwned } from './owned-storage';
import { forgetUnpaid } from './unpaid-booking';

const KEY = 'hf_booking_answers';

export interface HeldAnswers {
  /** The category they were given for; another category asks again. */
  categoryId: string;
  /** What the form held, so "change my answers" does not start blank. */
  values: AnswerValues;
  /** What `POST /bookings` takes. */
  answers: QuestionAnswer[];
  /** Sent as `questionIds` on the trainer search. */
  restrictIds: string[];
  /** Trainer tiers allowed, null when no answer restricts. */
  tiers: string[] | null;
}

function parse(raw: string | null, categoryId: string): HeldAnswers | null {
  if (!raw) return null;
  try {
    const held = JSON.parse(raw) as HeldAnswers;
    return held.categoryId === categoryId ? held : null;
  } catch {
    return null;
  }
}

export function holdAnswers(held: HeldAnswers): void {
  // An unpaid booking carries the answers it was made with, not these.
  forgetUnpaid();
  writeOwned(KEY, JSON.stringify(held));
}

export const clearAnswers = () => removeOwned(KEY);

/** Deletes the answers unless they are `owner`'s. */
export const keepAnswersFor = (owner: string | null) => keepOnlyFor(owner, KEY);

export const heldAnswers = (categoryId: string) => parse(readOwned(KEY), categoryId);

/** Null = not answered. Undefined = still rendering on the server. */
export function useHeldAnswers(categoryId: string): HeldAnswers | null | undefined {
  const raw = useOwned(KEY);
  return useMemo(
    () => (raw === undefined ? undefined : parse(raw, categoryId)),
    [raw, categoryId],
  );
}
