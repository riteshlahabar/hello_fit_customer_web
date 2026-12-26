// "Total spent" on My Bookings (26-12-2026).

import type { Booking } from '@/data/bookings';

/**
 * The price of every booking that was paid for and not given up. An unpaid one
 * cost nothing yet, and a cancelled or refunded one is not money spent. Added
 * up in paise, so that no rupee is lost to fractions.
 */
export function totalSpent(rows: Pick<Booking, 'payment' | 'status' | 'price'>[]): number {
  const paise = rows
    .filter((row) => row.payment === 'Paid' && row.status !== 'cancelled')
    .reduce((total, row) => total + Math.round(row.price * 100), 0);
  return paise / 100;
}
