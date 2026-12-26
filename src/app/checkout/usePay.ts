'use client';

// The pay flow — PDF §5.8 / US-W09.
//
// The order of operations is the spec's, not the design's:
//
//   quote (with the coupon)  →  create the booking  →  gateway  →  verify
//
// The booking is created *here* rather than on the booking page because the
// coupon lives on this screen: a discount has to be priced into the booking
// before it exists, and `Booking.payable` is fixed once it does. The booking
// lands in PENDING_PAYMENT holding the slot, and the server's answer to
// `verify` is the only thing that confirms it — "prevent incorrect
// confirmation based solely on an unverified client-side payment response".
//
// **A retry pays the booking already made** (`bookingToPay.ts`). The three
// ways it can settle are in `collectPayment.ts`.

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginFromHere } from '@/lib/after-login';
import { isSignedIn } from '@/lib/auth';
import type { Quote } from '@/lib/booking';
import { clearAnswers } from '@/lib/booking-answers';
import { confirmedHref, packagesHref } from '@/lib/category-flow';
import { forgetUnpaid, holdUnpaid } from '@/lib/unpaid-booking';
import { bookingToPay, type NewBooking } from './bookingToPay';
import { collectPayment } from './collectPayment';
import type { Method } from './PaymentMethods';

export interface PayInput extends NewBooking {
  complete: boolean;
  /** The price on the screen. */
  quote: Quote | null;
  method: Method;
  who: { name: string; email: string; mobile: string };
}

export function usePay(input: PayInput) {
  const router = useRouter();
  const [paying, setPaying] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const confirmed = useCallback(
    (bookingId: string) => {
      // Here, not after the create: a failed payment is retried from this
      // page, and the booking has to be there for it.
      clearAnswers();
      forgetUnpaid();
      router.push(confirmedHref(bookingId, input.categoryId));
    },
    [router, input.categoryId],
  );

  const pay = useCallback(async () => {
    // Logged out in another tab.
    if (!isSignedIn()) return router.replace(loginFromHere());

    if (!input.complete || !input.quote) {
      return setStatus(
        'Your booking details are incomplete. Start again from the booking page.',
      );
    }

    setPaying(true);
    setStatus('Holding your slot…');

    const found = await bookingToPay(input, input.quote);

    if (found.kind === 'answers') {
      setPaying(false);
      setStatus('Please answer the health questions again to continue.');
      return router.push(packagesHref(input.categoryId));
    }
    if (found.kind === 'stop') {
      setPaying(false);
      return setStatus(found.reason);
    }
    // Paid: it stays busy until the confirmed page opens, never an error.
    if (found.kind === 'paid') return confirmed(found.bookingId);

    const { booking } = found;
    const problem = await collectPayment({
      bookingId: booking.bookingId,
      method: input.method,
      who: input.who,
      publicKey: booking.publicKey,
      onPublicKey: (publicKey) => holdUnpaid(input, { ...booking, publicKey }),
      onStatus: setStatus,
    });

    if (!problem) return confirmed(booking.bookingId);
    setPaying(false);
    setStatus(problem);
  }, [input, confirmed, router]);

  return { pay, paying, status };
}
