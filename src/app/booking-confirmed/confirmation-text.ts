// What the confirmation card says about the payment. Pure, so that each state
// can be tested: paid, not paid yet, not paid in time, and given back.

import type { Refund } from '@/lib/billing';
import type { BookingDetail } from '@/lib/booking';
import { REFUND_WORDS, fullRefund, refundDestination } from '@/lib/booking-refunds';
import { STATUS_WORDS } from '@/lib/session-status';

export interface ConfirmationText {
  title: string;
  lead: string;
  symbol: '✓' | '!';
  notice: string;
  noticeText: string;
  totalLabel: string;
  badge: string;
}

const NOT_IN_TIME = 'It was not paid in time, so the session is not confirmed.';

function refundedText(refund: Refund, released: boolean, status?: string): ConfirmationText {
  const word = REFUND_WORDS[refund.status];
  const ended = (status && STATUS_WORDS[status]) || 'Cancelled';
  const where =
    refund.status === 'COMPLETED'
      ? `${refundDestination(refund)}.`
      : 'The Refunds page in your account shows each refund and its status.';

  return {
    title: 'Booking created',
    lead: released ? NOT_IN_TIME : `${ended}.`,
    symbol: '!',
    notice: `${refund.status === 'COMPLETED' ? word : `Refund: ${word}`} · ${released ? 'Slot released' : ended}`,
    noticeText: released ? `${where} Please make a new booking.` : where,
    totalLabel: 'Total paid',
    badge: refund.status === 'COMPLETED' ? word : `Refund: ${word}`,
  };
}

export function confirmationText(
  booking: Pick<BookingDetail, 'id' | 'payable' | 'paymentStatus'> & {
    sessions: { status: string }[];
  },
  refunds: Refund[],
): ConfirmationText {
  // The API's word for a booking whose hold ended before it was paid.
  const released = booking.paymentStatus === 'FAILED';

  const refund = fullRefund(refunds, booking);
  if (refund) return refundedText(refund, released, booking.sessions[0]?.status);

  if (booking.paymentStatus === 'PAID') {
    return {
      title: 'Booking confirmed!',
      lead: 'Your session is in the calendar. The details are below so you can get ready with confidence.',
      symbol: '✓',
      notice: 'Payment successful · Booking confirmed',
      noticeText: 'A receipt is recorded against this booking in your account.',
      totalLabel: 'Total paid',
      badge: '✓ Paid',
    };
  }

  return {
    title: 'Booking created',
    lead: released
      ? NOT_IN_TIME
      : 'Your slot is held for a short while. The session is confirmed once the payment is complete.',
    symbol: '!',
    notice: released
      ? 'Payment not completed · Slot released'
      : `Payment ${booking.paymentStatus.toLowerCase()} · Awaiting payment`,
    noticeText: released
      ? 'Please make a new booking.'
      : 'If it is not paid in time, the slot is released and you can book again.',
    totalLabel: 'Total payable',
    badge: 'Awaiting payment',
  };
}
