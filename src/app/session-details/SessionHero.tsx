import Link from 'next/link';
import type { BookingDetail } from '@/lib/booking';
import { clockOf } from '@/lib/clock';
import { STATUS_WORDS } from '@/lib/session-status';

/** The top of the page: the service, the booking code and the session card. */
export function SessionHero({
  booking,
  session,
  minutes,
}: {
  booking: BookingDetail | null;
  session: BookingDetail['sessions'][number] | null;
  minutes: number;
}) {
  const service = booking?.service;

  return (
    <section className="hero">
      <div className="crumbs">
        <Link href="/dashboard">Dashboard</Link>　/　<Link href="/my-bookings">My Bookings</Link>　/　Session Details
      </div>
      <div className="hero-grid">
        <div>
          <div className="eyebrow">{session?.status === 'COMPLETED' ? 'Completed session' : 'Your session'}</div>
          <h1>{(service?.name ?? 'Your session').toUpperCase()}</h1>
          <p>
            {booking
              ? `Booking ${booking.code}. The details below come straight from your booking.`
              : 'Loading your session…'}
          </p>
          <div className="hero-meta">
            <span className="pill orange">🏋️ {service?.name ?? 'Session'}</span>
            <span className="pill">◷ {minutes} minutes</span>
            <span className="pill">▦ {session ? STATUS_WORDS[session.status] ?? session.status : '—'}</span>
          </div>
        </div>
        <div className="hero-visual">
          <div className="visual-card">
            <div className="visual-top">
              <div>
                <div className="bigicon">🏋️‍♀️</div>
                <strong>Train with purpose.</strong>
                <span>Move well, build steadily.</span>
              </div>
              <div className="visual-time">{minutes} MIN</div>
            </div>
            <div style={{ height: '1px', background: '#eee4da', margin: '14px 0' }}></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}>
              <span>Session <b>{session ? `${session.sequence} of ${booking?.sessions.length}` : '—'}</b></span>
              <span>Starts <b>{session ? clockOf(session.fromMinute) : '—'}</b></span>
              <span>Paid <b>{booking?.paymentStatus === 'PAID' ? 'Yes' : 'No'}</b></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
