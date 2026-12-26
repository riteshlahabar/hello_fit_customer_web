'use client';

// The booking made by "Pay" that is not paid yet.
//
// Every Pay used to make a new booking. After a failed payment the first one
// was still holding the slot, so the retry was refused with "teacher is no
// longer available" by the customer's own booking. Checkout now remembers it
// and pays that one.

import { useMemo } from 'react';
import type { Quote } from './booking';
import { keepOnlyFor, readOwned, removeOwned, useOwned, writeOwned } from './owned-storage';

const KEY = 'hf_unpaid_booking';

/** What makes two checkouts the same booking. */
export interface BookingChoice {
  serviceId: string;
  packageId: string;
  addressId: string;
  sessionDate: string;
  fromMinute: number;
  trainerId: string;
}

export interface UnpaidBooking {
  bookingId: string;
  /** Fixed on the server with the booking, like the price below. */
  coupon: string;
  /** The price the booking was made at. */
  quote: Quote;
  /**
   * The gateway's public key, from the first order. The API leaves it out
   * when it answers with an order that is already open.
   */
  publicKey?: string;
}

const choiceKey = (choice: BookingChoice) =>
  [
    choice.serviceId,
    choice.packageId,
    choice.addressId,
    choice.sessionDate,
    choice.fromMinute,
    choice.trainerId,
  ].join('|');

function parse(raw: string | null | undefined, wanted: string): UnpaidBooking | null {
  if (!raw) return null;
  try {
    const { choice, booking } = JSON.parse(raw) as { choice: string; booking: UnpaidBooking };
    return choice === wanted ? booking : null;
  } catch {
    return null;
  }
}

/** The unpaid booking for exactly this choice, or null. */
export const unpaidFor = (choice: BookingChoice) => parse(readOwned(KEY), choiceKey(choice));

export function useUnpaid(choice: BookingChoice): UnpaidBooking | null {
  const raw = useOwned(KEY);
  const wanted = choiceKey(choice);
  return useMemo(() => parse(raw, wanted), [raw, wanted]);
}

export const holdUnpaid = (choice: BookingChoice, booking: UnpaidBooking) =>
  writeOwned(KEY, JSON.stringify({ choice: choiceKey(choice), booking }));

export const forgetUnpaid = () => removeOwned(KEY);

export const keepUnpaidFor = (owner: string | null) => keepOnlyFor(owner, KEY);
