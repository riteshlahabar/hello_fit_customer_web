// "Total spent" on My Bookings (26-12-2026).

import type { Booking } from '@/data/bookings';
import type { Refund } from './billing';
import { refundedPaise } from './booking-refunds';

/**
 * The price of every booking that was paid for and not given up, less what was
 * refunded of it. An unpaid one cost nothing yet, and a cancelled or refunded
 * one is not money spent. Added up in paise, so that no rupee is lost to
 * fractions.
 */
export function totalSpent(
  rows: Pick<Booking, 'bookingId' | 'payment' | 'status' | 'price'>[],
  refunds: Pick<Refund, 'bookingId' | 'amount' | 'status' | 'mode'>[],
): number {
  const paise = rows
    .filter((row) => row.payment === 'Paid' && row.status !== 'cancelled')
    .reduce(
      (total, row) =>
        total + Math.max(0, Math.round(row.price * 100) - refundedPaise(refunds, row.bookingId)),
      0,
    );
  return paise / 100;
}
