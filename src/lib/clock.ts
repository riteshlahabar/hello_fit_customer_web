// Clock and calendar arithmetic for the booking flow.
//
// Split out of `booking.ts` on 21 Nov 2026: `clockOf` is wanted by the
// confirmation page and the session-details page, neither of which has
// anything to do with slots or quotes, and the file was over the 200-line
// rule before the start-time work added to it.
//
// Everything here is **minutes from midnight**, the unit the scheduling
// engine stores (`BookingSession.fromMinute`). Integer arithmetic cannot
// shift a session by an hour the way a time-zone conversion can.

import type { Booking } from '@/data/bookings';
import { instantFromIst, istDateKey, istToday } from './timezone';

/** `480` → `08:00 AM`. */
export function clockOf(minute: number): string {
  const hour24 = Math.floor(minute / 60);
  const minutes = String(minute % 60).padStart(2, '0');
  const suffix = hour24 < 12 ? 'AM' : 'PM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${minutes} ${suffix}`;
}

/**
 * `08:00 AM` → `480`. The inverse of `clockOf`, for a row that carries only
 * the printed string — the static fallback bookings in `data/bookings.ts`
 * have no minute columns. Unreadable → midnight, never NaN.
 */
export function minuteOfClock(printed: string): number {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(printed.trim());
  if (!match) return 0;

  const hour = (Number(match[1]) % 12) + (match[3].toUpperCase() === 'PM' ? 12 : 0);
  return hour * 60 + Number(match[2]);
}

/** `60 min` → `60`. Same fallback as the API mapper's: an hour. */
export function minutesOfDuration(printed: string): number {
  const match = /(\d+)/.exec(printed);
  return match ? Number(match[1]) : 60;
}

/**
 * The instant, in ms, at `minute` minutes past midnight **in India** on
 * calendar day `iso`, whatever zone the reader's device is set to.
 *
 * Built part by part, never `new Date(iso)`: an ISO date string parses as UTC
 * midnight and lands on the day before in any UTC+ zone — the trap
 * `data/bookings.ts` and the backend's `calendar.ts` both warn about.
 */
export function instantOf(iso: string, minute: number): number {
  const [y, m, d] = iso.split('-').map(Number);
  return instantFromIst(y, m - 1, d, minute).getTime();
}

/**
 * When the session shown on a booking row starts and ends, as instants.
 *
 * Prefers the minute columns the API sends; falls back to parsing the
 * printed `08:00 AM` / `60 min` strings so the static rows still work. The
 * **end** is what tells a page that a session is over — a booking is not
 * "past" the moment it begins.
 */
export function sessionWindow(booking: Booking): { start: number; end: number } {
  const from = booking.fromMinute ?? minuteOfClock(booking.time);
  const to =
    booking.toMinute !== undefined && booking.toMinute > from
      ? booking.toMinute
      : from + minutesOfDuration(booking.duration);

  return { start: instantOf(booking.date, from), end: instantOf(booking.date, to) };
}

/** Chronological by the session each row shows — date first, then the clock. */
export const byStart = (a: Booking, b: Booking) =>
  sessionWindow(a).start - sessionWindow(b).start;

/**
 * The next `count` calendar days as YYYY-MM-DD, starting **today in India**.
 *
 * Counted in IST, not in whatever zone the renderer sits in: this runs on the
 * Next.js server as well as in the browser, and on a UTC host the strip would
 * have opened on yesterday until 05:30 every morning.
 */
export function nextDays(count: number): string[] {
  const days: string[] = [];
  // Walk in UTC from IST midnight, so no host zone and no DST can touch it.
  const cursor = new Date(`${istToday()}T00:00:00Z`);

  for (let index = 0; index < count; index += 1) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return days;
}

/** `2026-11-21` → `0`–`6`, Sunday first, the way `Package.allowedWeekdays` counts. */
export function weekdayOf(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).getDay();
}

/**
 * `2026-11-21` → the parts the date strip draws, plus the long form the
 * summary prints.
 *
 * `dd-mm-yyyy` is the project rule for a date a person reads, so `long`
 * carries it alongside the weekday rather than the locale's own order.
 * Built and read in UTC, so the reader's zone cannot move the day.
 */
export function dateParts(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const when = new Date(Date.UTC(y, m - 1, d));
  const weekday = when.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' }).toUpperCase();
  const day = String(d).padStart(2, '0');
  const month = String(m).padStart(2, '0');

  return {
    weekday,
    day,
    monthName: when.toLocaleDateString('en-IN', { month: 'short', timeZone: 'UTC' }).toUpperCase(),
    /** "SAT, 21-11-2026" — rule 4, `state/date-format.md`. */
    long: `${weekday}, ${day}-${month}-${y}`,
  };
}

/**
 * `2026-11-21` → `21-11-2026`. Rule 4, with no weekday attached. For a
 * calendar day; an instant goes through `ddMmYyyyOfInstant` below.
 *
 * `dateParts().long` already prints the rule's order, but it leads with the
 * weekday because every caller so far was a session date, where the day of
 * the week is the useful part. A date of birth is not that, so it gets the
 * bare form rather than "SAT, 21-11-2026".
 */
export function ddMmYyyy(iso: string): string {
  const [y, m, d] = iso.split('-');
  return y && m && d ? `${d}-${m}-${y}` : '';
}

/**
 * `2026-12-24T18:45:00.000Z` → `25-12-2026`: the Indian day an instant falls
 * on, for a timestamp such as an invoice's. Never for a session date, which is
 * already a day. Unreadable → empty.
 */
export function ddMmYyyyOfInstant(iso: string): string {
  const instant = new Date(iso);
  return Number.isNaN(instant.getTime()) ? '' : ddMmYyyy(istDateKey(instant));
}
