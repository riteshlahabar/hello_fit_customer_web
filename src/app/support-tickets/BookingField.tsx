import { ddMmYyyy } from '@/lib/clock';
import type { Booking } from '@/data/bookings';
import { LIMITS, type ContactValues } from './contact-form.rules';
import { FieldRow } from './FieldRow';

interface Props {
  /** The customer's own bookings; null for a visitor, who types an ID. */
  bookings: Booking[] | null;
  loading: boolean;
  values: ContactValues;
  error?: string;
  onChange: (change: Partial<ContactValues>) => void;
}

/** Optional. A customer picks one of their own; a visitor may type an ID. */
export function BookingField({ bookings, loading, values, error, onChange }: Props) {
  if (!bookings) {
    return (
      <FieldRow id="booking" label="Booking ID (optional)" error={error}>
        {(aria) => (
          <input
            {...aria}
            value={values.bookingRef}
            maxLength={LIMITS.bookingRef}
            disabled={loading}
            onChange={(event) => onChange({ bookingRef: event.target.value })}
            placeholder="e.g. HF-000123"
          />
        )}
      </FieldRow>
    );
  }

  return (
    <FieldRow id="booking" label="Booking (optional)" error={error}>
      {(aria) => (
        <select
          {...aria}
          value={values.bookingId}
          disabled={bookings.length === 0}
          onChange={(event) => onChange({ bookingId: event.target.value })}
        >
          <option value="">
            {bookings.length === 0 ? 'You have no bookings yet' : 'Not about one booking'}
          </option>
          {bookings.map((booking) => (
            <option key={booking.bookingId ?? booking.id} value={booking.bookingId}>
              {`${booking.id} · ${booking.service} · ${ddMmYyyy(booking.date)}`}
            </option>
          ))}
        </select>
      )}
    </FieldRow>
  );
}
