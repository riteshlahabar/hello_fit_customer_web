'use client';

// The live half of the session page: the service, the day and time, the
// address, the assigned trainer and the session's own status, read back from
// `/app/customer/bookings/:id`.
//
// Reached as `/session-details?booking=<id>`, and `?session=<id>` picks one
// occurrence of a package. Without a booking in the link there is nothing to
// show, so the page says so and points at My Bookings rather than rendering
// the demo's "Full Body Strength · Sneha Patil".
//
// The status label is the session's real `SessionStatus` — thirteen of them
// exist; they are shown in words rather than rolled up, because on a single
// session "cancelled by the teacher" and "you cancelled" are different news.

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { getBookingDetail } from '@/lib/booking';
import { shownSession } from '@/lib/bookings';
import type { BookingDetail } from '@/lib/booking';
import { AppointmentPanel } from './AppointmentPanel';
import { SessionCodes } from './SessionCodes';
import { SessionHero } from './SessionHero';
import { SessionStats } from './SessionStats';
import { TrainerPanel } from './TrainerPanel';
import { WorkoutGuide, ReadinessChecklist, EquipmentAndSafety } from './WorkoutGuide';

export function SessionDetails() {
  const router = useRouter();
  const params = useSearchParams();
  const bookingId = params.get('booking') ?? '';
  const sessionId = params.get('session') ?? '';

  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Derived rather than set in an effect: whether the link names a booking is
  // known at render time.
  const missing = bookingId ? null : 'Open a session from My Bookings to see its details.';

  useEffect(() => {
    if (!bookingId) return;

    let cancelled = false;

    void (async () => {
      const result = await getBookingDetail(bookingId);
      if (cancelled) return;

      if (result.unauthorised) {
        router.replace('/login');
        return;
      }

      setError(result.error ?? null);
      setBooking(result.booking ?? null);
    })();

    return () => {
      cancelled = true;
    };
  }, [bookingId, router]);

  // No session in the link: the next unfinished one, as My Bookings shows, or
  // the last when all are over (client, 15-12-2026).
  const session =
    booking?.sessions.find((s) => s.id === sessionId) ?? shownSession(booking?.sessions ?? []) ?? null;

  const service = booking?.service;
  const trainer = session?.instructor;
  const minutes =
    session && session.toMinute > session.fromMinute
      ? session.toMinute - session.fromMinute
      : (service?.durationMin ?? 60);

  const problem = missing ?? error;

  if (problem) {
    return (
      <section className="hero">
        <div className="crumbs"><Link href="/my-bookings">My Bookings</Link>　/　Session Details</div>
        <div className="hero-grid">
          <div>
            <div className="eyebrow">Nothing to show</div>
            <h1>SESSION<br />DETAILS</h1>
            <p>{problem}</p>
            <div className="hero-actions"><Link className="btn primary" href="/my-bookings">Go to My Bookings</Link></div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <SessionHero booking={booking} session={session} minutes={minutes} />
      <SessionStats booking={booking} session={session} minutes={minutes} />

      <SessionCodes sessions={booking?.sessions ?? []} />

      <div className="layout">
        <div>
          <WorkoutGuide />
          <ReadinessChecklist />
        </div>

        <aside>
          <AppointmentPanel booking={booking} session={session} />
          <TrainerPanel trainer={trainer} />

          <EquipmentAndSafety />
        </aside>
      </div>
    </>
  );
}
