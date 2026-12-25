import type { BookingDetail } from '@/lib/booking';
import { clockOf, ddMmYyyy } from '@/lib/clock';

/** When, where and which booking, in the side column. */
export function AppointmentPanel({
  booking,
  session,
}: {
  booking: BookingDetail | null;
  session: BookingDetail['sessions'][number] | null;
}) {
  return (
    <section className="panel">
      <div className="panel-head">
        <div><h2>Session details</h2><div className="panel-sub">Your booked appointment.</div></div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <span style={{ fontSize: '19px' }}>📅</span>
          <div>
            <div style={{ fontSize: '11px', fontWeight: '800' }}>
              {session ? ddMmYyyy(session.sessionDate.slice(0, 10)) : '—'}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '3px' }}>
              {session ? `${clockOf(session.fromMinute)} – ${clockOf(session.toMinute)}` : ''}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <span style={{ fontSize: '19px' }}>📍</span>
          <div>
            <div style={{ fontSize: '11px', fontWeight: '800' }}>{booking?.address?.label ?? '—'}</div>
            <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '3px' }}>
              {booking?.address ? `${booking.address.line1} · ${booking.address.pincode}` : ''}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <span style={{ fontSize: '19px' }}>🧾</span>
          <div>
            <div style={{ fontSize: '11px', fontWeight: '800' }}>Booking {booking?.code ?? '—'}</div>
            <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '3px' }}>
              {booking ? `₹${Number(booking.payable).toLocaleString('en-IN')} · ${booking.paymentStatus}` : ''}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
