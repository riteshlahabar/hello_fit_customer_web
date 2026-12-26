// Whether choices that came back in a link still hold.
//
// Between leaving the booking and returning, the day can close or the time can
// be taken. The API would refuse it at payment, so it is dropped here, where
// the customer can pick another. Pure, so it can be tested on its own.

import type { Slot } from '@/lib/slots';
import { isAnswered, type Draft, type StepNumber } from './steps';

/** The times on offer for one day, as far as they are known. */
export interface Offer {
  /** The day being shown; blank while the open days are being read. */
  date: string;
  slots: Slot[];
  /** False until both the open days and this day's times are in. */
  ready: boolean;
}

/**
 * The chosen time, or null when it is gone.
 *
 * `mine` is a time held by the customer's own unpaid booking. The API does not
 * offer it, since it is taken, but it is theirs to pay for.
 */
export function settleSlot(
  chosen: { date: string; slot: Slot | null },
  offer: Offer,
  mine: boolean,
): Slot | null {
  if (!chosen.slot || !offer.ready) return chosen.slot;
  if (chosen.date !== offer.date) return null;

  const { fromMinute } = chosen.slot;
  return offer.slots.find((row) => row.fromMinute === fromMinute) ?? (mine ? chosen.slot : null);
}

/** The furthest step, up to the one asked for, whose earlier steps still hold. */
export function settleStep(
  asked: StepNumber,
  draft: Draft,
  ready: { packages: boolean; times: boolean },
): StepNumber {
  if (asked > 1 && ready.packages && !isAnswered(1, draft)) return 1;
  if (asked > 2 && ready.packages && !isAnswered(2, draft)) return 2;
  if (asked > 3 && ready.times && !isAnswered(3, draft)) return 3;
  return asked;
}
