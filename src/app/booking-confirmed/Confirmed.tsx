'use client';

// The live confirmation (PDF §5.7: "generate and display the booking
// reference" and "show the relevant booking status"). Everything here came
// from the server's own record of the booking — the demo showed a fixed
// HF-261103-4827 for ₹540 paid by UPI.
//
// The headline follows `paymentStatus` and the refunds (`confirmation-text.ts`), not the fact that the customer
// arrived on this page: a booking still PENDING_PAYMENT says so, because the
// spec forbids confirming on the strength of a client-side payment response
// alone. It names no page to pay from: My Bookings has no pay button.

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { getBookingDetail } from '@/lib/booking';
import type { BookingDetail } from '@/lib/booking';
import { listAllRefunds, type Refund } from '@/lib/billing';
import { BookingFacts } from './BookingFacts';
import { confirmationText } from './confirmation-text';

/**
 * Tells the stylesheet how tall the card is. It stays in view beside the
 * questions, and one taller than the window has to stop at its own end so its
 * buttons can still be reached.
 */
function measure(card: HTMLElement | null) {
  if (!card) return;
  const watch = new ResizeObserver(() => card.style.setProperty('--card-h', `${card.offsetHeight}px`));
  watch.observe(card);
  return () => watch.disconnect();
}

export function Confirmed() {
  const router = useRouter();
  const params = useSearchParams();
  const bookingId = params.get('booking') ?? '';

  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Derived, not set in an effect: whether the link carries a booking is
  // known at render time, so there is nothing to wait for.
  const missing = bookingId ? null : 'No booking reference in the link.';

  useEffect(() => {
    if (!bookingId) return;

    let cancelled = false;

    void (async () => {
      const [result, given] = await Promise.all([getBookingDetail(bookingId), listAllRefunds()]);
      if (cancelled) return;

      if (result.unauthorised) {
        router.replace('/login');
        return;
      }

      setError(result.error ?? null);
      setRefunds(given ?? []);
      setBooking(result.booking ?? null);
    })();

    return () => {
      cancelled = true;
    };
  }, [bookingId, router]);

  const problem = missing ?? error;

  if (problem) {
    return (
      <div className="side">
        <section className="success-card">
          <div className="card-body">
            <div className="section-title">We could not open that booking</div>
            <p className="help">{problem}</p>
            <div className="actions"><Link className="btn" href="/my-bookings">Go to My Bookings</Link></div>
          </div>
        </section>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="side">
        <section className="success-card">
          <div className="card-body"><div className="section-title">Loading your confirmation…</div></div>
        </section>
      </div>
    );
  }

  const says = confirmationText(booking, refunds);

  return (
    <div className="side">
      <section className="success-card" ref={measure}>
        <div className="success-top">
          <div className="success-row">
            <div className="checkmark">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 12 4 4L19 6"></path>
              </svg>
            </div>
            <div>
              <div className="eyebrow">You&apos;re one step closer</div>
              <h1>{says.title}</h1>
            </div>
          </div>
          <p>{says.lead}</p>
          <div className="ref-pill">
            <span>BOOKING ID</span>
            <strong id="bookingId">{booking.code}</strong>
            <button
              type="button"
              id="copyId"
              onClick={() => {
                void navigator.clipboard?.writeText(booking.code).then(() => setCopied(true));
              }}
            >
              {copied ? 'COPIED' : 'COPY ID'}
            </button>
          </div>
        </div>

        <div className="card-body">
          <div className="notice">
            <div className="symbol">{says.symbol}</div>
            <div>
              <strong>{says.notice}</strong>
              <p>{says.noticeText}</p>
            </div>
          </div>

          <BookingFacts booking={booking} says={says} />

          <div className="actions">
            <Link className="btn" href="/my-bookings">My bookings</Link>
            <button className="btn outline" id="printBtn" type="button" onClick={() => window.print()}>
              Print confirmation ↗
            </button>
            <Link className="btn outline" href="/">Back to home</Link>
          </div>
          <p className="help">
            Need help with your session? <a href="mailto:support@hellofit.example">Contact HelloFit support</a>
          </p>
        </div>
      </section>
    </div>
  );
}
