'use client';

// The live half of My Bookings: the "All sessions" head, the four stat cards
// and the list.
//
// The demo's stats were fixed strings (2, 8, ₹5,250, 1) with the caption
// "Across your sample bookings". They are counted from the real bookings
// now; the markup, classes and ids are the demo's.
//
// **One page, one list, from 27-11-2026.** Until then there were two My
// Bookings: this route, and a panel inside the dashboard headed "All sessions"
// that the sidebar's row opened instead — a plainer list of the same bookings,
// with no stats and no search. The client had them merged into this one, which
// now carries the sidebar so it never opens on its own. The dashboard panel
// and `LiveBookingsPanel` are deleted.
//
// The "All sessions" head came across with it. Its status filter did **not**:
// `BookingList` already filters by status, with four states, live counts,
// search and sort, so a second control would have been two things fighting
// over one list. Note for the client: that filter therefore sits with the list
// it filters, below the tiles rather than above them — a filter drawn above
// the tiles reads as filtering the tiles, and the tiles are totals.
//
// A signed-out visitor is sent to /login rather than shown an empty page —
// every route here needs a token.

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookingList } from '@/components/BookingList';
import { money } from '@/data/bookings';
import { listAllRefunds, type Refund } from '@/lib/billing';
import { getMyBookings } from '@/lib/bookings';
import { totalSpent } from '@/lib/total-spent';
import type { Booking } from '@/data/bookings';

export function MyBookings() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  /** Null when they could not be read, so what was spent is not known. */
  const [refunds, setRefunds] = useState<Refund[] | null>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const [result, given] = await Promise.all([getMyBookings(), listAllRefunds()]);
      if (cancelled) return;

      if (result.unauthorised) {
        router.replace('/login');
        return;
      }

      setError(result.error ?? null);
      setRefunds(given);
      setBookings(result.bookings);
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  const rows = bookings ?? [];

  const stats = {
    upcoming: rows.filter((b) => b.status === 'upcoming').length,
    completed: rows.filter((b) => b.status === 'completed').length,
    cancelled: rows.filter((b) => b.status === 'cancelled').length,
    spent: refunds ? totalSpent(rows, refunds) : null,
  };

  return (
    <>
      <div className="section-head">
        <h2>All sessions</h2>
        <p>Every session on your account.</p>
      </div>

      <section className="stats">
        <div className="stat">
          <div className="stat-top">
            <span>Upcoming sessions</span>
            <span className="stat-icon">▣</span>
          </div>
          <strong id="statUpcoming">{stats.upcoming}</strong>
          <small>Ready for your next workout</small>
        </div>
        <div className="stat">
          <div className="stat-top">
            <span>Completed sessions</span>
            <span className="stat-icon">✓</span>
          </div>
          <strong id="statCompleted">{stats.completed}</strong>
          <small>You&apos;re building consistency</small>
        </div>
        <div className="stat">
          <div className="stat-top">
            <span>Total spent</span>
            <span className="stat-icon">₹</span>
          </div>
          <strong id="statSpent">{stats.spent === null ? '—' : money(stats.spent)}</strong>
          <small>Across your bookings</small>
        </div>
        <div className="stat">
          <div className="stat-top">
            <span>Cancelled</span>
            <span className="stat-icon">↗</span>
          </div>
          <strong id="statCancelled">{stats.cancelled}</strong>
          <small>Booking history overview</small>
        </div>
      </section>

      {bookings === null ? (
        <div className="booking-list">Loading your bookings…</div>
      ) : error ? (
        <div className="booking-list">{error}</div>
      ) : (
        <BookingList bookings={bookings} />
      )}
    </>
  );
}
