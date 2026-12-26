'use client';

// Which booking "Pay" is for: the unpaid one already holding this slot, or a
// new one.
//
// The server is asked before the unpaid one is paid again. Its hold ends after
// a while, and a payment that looked failed here may have gone through there.

import { createBooking, getBookingDetail, type Quote } from '@/lib/booking';
import { heldAnswers } from '@/lib/booking-answers';
import {
  forgetUnpaid,
  holdUnpaid,
  unpaidFor,
  type BookingChoice,
  type UnpaidBooking,
} from '@/lib/unpaid-booking';

export interface NewBooking extends BookingChoice {
  toMinute: number;
  /** Set inside the category flow, blank otherwise. */
  categoryId: string;
  coupon: string;
  notes: string;
}

export type ToPay =
  | { kind: 'pay'; booking: UnpaidBooking }
  | { kind: 'paid'; bookingId: string }
  /** The health answers are missing, and a new booking needs them. */
  | { kind: 'answers' }
  | { kind: 'stop'; reason: string };

const HOLD_ENDED =
  'Your slot was held for a short while and that time is over. Please check the price and pay again.';

async function resume(booking: UnpaidBooking): Promise<ToPay> {
  const { booking: now, error } = await getBookingDetail(booking.bookingId);
  if (!now) return { kind: 'stop', reason: error ?? 'Could not open your booking.' };

  switch (now.paymentStatus) {
    case 'UNPAID':
    case 'PENDING':
      return { kind: 'pay', booking };
    case 'FAILED':
      // Stops rather than books again: the price may have changed since.
      forgetUnpaid();
      return { kind: 'stop', reason: HOLD_ENDED };
    default:
      return { kind: 'paid', bookingId: booking.bookingId };
  }
}

export async function bookingToPay(input: NewBooking, quote: Quote): Promise<ToPay> {
  const unpaid = unpaidFor(input);
  if (unpaid) return resume(unpaid);

  // In the category flow the booking never goes without its answers: they
  // are what the API checks the trainer against.
  const held = input.categoryId ? heldAnswers(input.categoryId) : null;
  if (input.categoryId && !held) return { kind: 'answers' };

  const created = await createBooking({
    serviceId: input.serviceId,
    addressId: input.addressId,
    sessionDate: input.sessionDate,
    fromMinute: input.fromMinute,
    ...(input.toMinute > input.fromMinute ? { toMinute: input.toMinute } : {}),
    ...(input.packageId ? { packageId: input.packageId } : {}),
    ...(input.trainerId ? { instructorId: input.trainerId } : {}),
    ...(input.coupon ? { couponCode: input.coupon } : {}),
    ...(input.notes ? { preferences: { note: input.notes } } : {}),
    ...(held ? { answers: held.answers } : {}),
  });

  if (!created.booking) {
    return { kind: 'stop', reason: created.error ?? 'Could not create the booking.' };
  }

  const booking: UnpaidBooking = {
    bookingId: created.booking.id,
    coupon: input.coupon,
    quote: { ...quote, payable: Number(created.booking.payable) },
  };
  holdUnpaid(input, booking);
  return { kind: 'pay', booking };
}
