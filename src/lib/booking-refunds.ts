// What a booking's refunds mean for it (26-12-2026).
//
// The API calls a refunded booking PAID, or FAILED when its money came too
// late to book anything. What went back is only in `GET /app/customer/refunds`,
// so the pages that state it work it out here, in paise.

import type { Refund } from './billing';

/** A refund's state, in the words of the Refunds page. */
export const REFUND_WORDS: Record<Refund['status'], string> = {
  PENDING: 'Awaiting review',
  APPROVED: 'Approved',
  PROCESSING: 'Being processed',
  COMPLETED: 'Refunded',
  REJECTED: 'Declined',
  FAILED: 'Could not be processed',
};

export const refundDestination = (refund: Pick<Refund, 'mode'>): string =>
  refund.mode === 'WALLET'
    ? 'Credited to your HelloFit wallet'
    : 'Returned to your original payment method';

type Row = Pick<Refund, 'bookingId' | 'amount' | 'status' | 'mode'>;

const paise = (rupees: number) => Math.round(rupees * 100);

const sum = (rows: Row[]) => rows.reduce((total, row) => total + paise(row.amount), 0);

/** Paise that are back with the customer. One on its way is not back yet. */
export const refundedPaise = (refunds: Row[], bookingId?: string): number =>
  sum(refunds.filter((row) => row.bookingId === bookingId && row.status === 'COMPLETED'));

/**
 * The refund to show for a booking whose whole price is given back, or null.
 * With several, the one that is not through yet. One that failed or was
 * declined is shown only when no other covers the price.
 */
export function fullRefund<T extends Row>(
  refunds: T[],
  booking: { id: string; payable: number | string },
): T | null {
  const rows = refunds.filter((row) => row.bookingId === booking.id);
  const live = rows.filter((row) => row.status !== 'FAILED' && row.status !== 'REJECTED');
  const covers = (some: T[]) => some.length > 0 && sum(some) >= paise(Number(booking.payable));

  const shown = [live, rows].find(covers);
  return shown?.find((row) => row.status !== 'COMPLETED') ?? shown?.[0] ?? null;
}
