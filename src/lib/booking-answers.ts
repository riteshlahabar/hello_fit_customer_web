'use client';

// The health answers for the booking being made.
//
// **`sessionStorage`, never the URL and never `localStorage`.** They are
// medical facts: a link gets shared, logged and kept in history, and
// `localStorage` would leave them on a shared computer. They go when the tab
// closes, when the customer signs out and when the booking is confirmed.

import { useMemo, useSyncExternalStore } from 'react';
import type { AnswerValues, QuestionAnswer } from './answer-rules';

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

/** Used when the browser blocks storage, so the flow still works in the page. */
let memory: string | null = null;
const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return sessionStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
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
  const raw = JSON.stringify(held);
  memory = raw;
  try {
    sessionStorage.setItem(KEY, raw);
  } catch {
    /* held in memory */
  }
  listeners.forEach((tell) => tell());
}

export function clearAnswers(): void {
  memory = null;
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* nothing stored */
  }
  listeners.forEach((tell) => tell());
}

export const heldAnswers = (categoryId: string) => parse(readRaw(), categoryId);

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => {
    listeners.delete(tell);
  };
};

const NOT_READ_YET = 'pending';

/** Null = not answered. Undefined = still rendering on the server. */
export function useHeldAnswers(categoryId: string): HeldAnswers | null | undefined {
  const raw = useSyncExternalStore(subscribe, readRaw, () => NOT_READ_YET);
  return useMemo(
    () => (raw === NOT_READ_YET ? undefined : parse(raw, categoryId)),
    [raw, categoryId],
  );
}
