// The recorded facts of the booking on the confirmation card: who, what, when,
// where and the money. Every figure is the server's own.

import { clockOf, ddMmYyyy } from '@/lib/clock';
import type { BookingDetail } from '@/lib/booking';
import type { ConfirmationText } from './confirmation-text';

const money = (n: number | string) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const initialsOf = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || '—';

export function BookingFacts({ booking, says }: { booking: BookingDetail; says: ConfirmationText }) {
  const first = booking.sessions[0];
  const trainer = first?.instructor;

  return (
    <>
      <div className="section-title">Your session</div>
      <div className="details">
        <div className="detail">
          <div className="label">Trainer</div>
          {trainer ? (
            <div className="trainer-row">
              <div className="avatar">{initialsOf(trainer.name)}</div>
              <div>
                <div className="value">{trainer.name}</div>
                {trainer.ratingAvg && <div className="sub">★ {Number(trainer.ratingAvg).toFixed(1)}</div>}
              </div>
            </div>
          ) : (
            <>
              <div className="value">Being assigned</div>
              <div className="sub">You will be told who is coming before the session.</div>
            </>
          )}
        </div>
        <div className="detail">
          <div className="label">Service booked</div>
          <div className="value">{booking.service?.name ?? 'Session'}</div>
          <div className="sub">
            {booking.service?.durationMin ?? 60} minutes
            {booking.sessions.length > 1 ? ` · ${booking.sessions.length} sessions` : ' · 1:1 session'}
          </div>
        </div>
        <div className="detail">
          <div className="label">Date &amp; time</div>
          <div className="value">{first ? ddMmYyyy(first.sessionDate.slice(0, 10)) : '—'}</div>
          <div className="sub">
            {first ? `${clockOf(first.fromMinute)} – ${clockOf(first.toMinute)}` : ''}
          </div>
        </div>
        <div className="detail">
          <div className="label">Session location</div>
          <div className="value">{booking.address?.label ?? 'At your home'}</div>
          <div className="sub">{booking.address ? `${booking.address.line1} · ${booking.address.pincode}` : ''}</div>
        </div>
      </div>

      <div className="section-title">Payment summary</div>
      <div className="pay">
        <div className="price-row">
          <span>{booking.service?.name ?? 'Session'}</span>
          <span className="amount">{money(booking.grossAmount)}</span>
        </div>
        {booking.addons.map((row, index) => (
          <div className="price-row" key={index}>
            <span>{row.addon.name}</span>
            <span className="amount">—</span>
          </div>
        ))}
        <div className="price-row"><span>Travel</span><span className="amount">{money(booking.travelCharge)}</span></div>
        <div className="price-row"><span>Taxes</span><span className="amount">{money(booking.tax)}</span></div>
        {Number(booking.discount) > 0 && (
          <div className="price-row">
            <span>Discount</span>
            <span className="amount">−{money(booking.discount)}</span>
          </div>
        )}
        <div className="price-row total">
          <span>
            {says.totalLabel} <span className="payment-badge">{says.badge}</span>
          </span>
          <span>{money(booking.payable)}</span>
        </div>
      </div>
    </>
  );
}
