import type { BookingDetail } from '@/lib/booking';
import { clockOf, ddMmYyyy } from '@/lib/clock';
import { STATUS_WORDS } from '@/lib/session-status';

/** The four figures under the hero: duration, date, location and status. */
export function SessionStats({
  booking,
  session,
  minutes,
}: {
  booking: BookingDetail | null;
  session: BookingDetail['sessions'][number] | null;
  minutes: number;
}) {
  return (
    <section className="stats">
      <div className="stat"><small>Duration</small><strong>{minutes} min</strong><em>Warm-up to cooldown</em></div>
      <div className="stat"><small>Date</small><strong style={{ fontSize: '17px' }}>{session ? ddMmYyyy(session.sessionDate.slice(0, 10)) : '—'}</strong><em>{session ? `${clockOf(session.fromMinute)} – ${clockOf(session.toMinute)}` : ''}</em></div>
      <div className="stat"><small>Location</small><strong style={{ fontSize: '17px' }}>{booking?.address?.label ?? '—'}</strong><em>{booking?.address?.pincode ?? ''}</em></div>
      <div className="stat"><small>Session status</small><strong id="sessionStatus" style={{ fontSize: '17px' }}>{session ? STATUS_WORDS[session.status] ?? session.status : '—'}</strong><em id="statusNote">{booking?.paymentStatus === 'PAID' ? 'Payment received' : 'Awaiting payment'}</em></div>
    </section>
  );
}
