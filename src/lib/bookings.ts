// Live bookings, mapped into the `Booking` shape `src/data/bookings.ts`
// already defines — so `BookingList` and the session-details page render
// unchanged. `bookings.ts` itself said this was the plan: "swap the import
// for a fetch".
//
// The API is session-shaped and the design is booking-shaped, so two things
// are derived here rather than read:
//
// - **status** — the design has three (`upcoming`/`completed`/`cancelled`)
//   and the API has thirteen session statuses. The rollup is below.
// - **emoji** — pure decoration with no column behind it, chosen from the
//   service name. A booking with no match gets the generic one rather than
//   a blank, because the card reserves space for it.

import { apiGetResult } from './api';
import { tokenStore } from './auth';
import { confirmedHref } from './category-flow';
import { sessionCode } from './session-code';
import { istToday, istWallClock } from './timezone';
import type { Booking, BookingStatus } from '@/data/bookings';

interface ApiSession {
  id: string;
  sequence: number;
  sessionDate: string;
  fromMinute: number;
  toMinute: number;
  status: string;
  checkInOtp?: string | null;
  checkOutOtp?: string | null;
  instructor?: { id: string; name: string } | null;
}

interface ApiBooking {
  id: string;
  code: string;
  type: string;
  payable: string;
  paymentStatus: string;
  createdAt: string;
  service?: { id: string; name: string; durationMin: number; categoryId: string } | null;
  afterBookingDue?: boolean;
  address?: { label: string; city?: { name: string } | null } | null;
  sessions: ApiSession[];
}

/** Session statuses that mean the booking is over, one way or another. */
const DONE = new Set(['COMPLETED']);
const DEAD = new Set([
  'CANCELLED_BY_CUSTOMER',
  'CANCELLED_BY_TEACHER',
  'CANCELLED_BY_ADMIN',
  'NO_SHOW_CUSTOMER',
  'NO_SHOW_TEACHER',
]);

type Occurrence = Pick<ApiSession, 'status' | 'sessionDate' | 'fromMinute' | 'toMinute'>;

/**
 * How long a session stays "the next one". `day`: until its day is out, since
 * its code is read out once it has ended. `end`: until it ends, for countdowns.
 */
export type ShownUntil = 'day' | 'end';

const over = (session: Occurrence) => DONE.has(session.status) || DEAD.has(session.status);

/** Chronological, the way the customer reads a package. */
const byWhen = (a: Occurrence, b: Occurrence) =>
  a.sessionDate.localeCompare(b.sessionDate) || a.fromMinute - b.fromMinute;

/** Judged in IST, like every session date. */
function ahead(session: Occurrence, until: ShownUntil): boolean {
  const now = new Date();
  const day = session.sessionDate.slice(0, 10);
  const today = istToday(now);
  if (day !== today) return day > today;

  const ist = istWallClock(now);
  return until === 'day' || session.toMinute > ist.getUTCHours() * 60 + ist.getUTCMinutes();
}

/**
 * The occurrence a booking row should be drawn from: its earliest unfinished
 * session still ahead. A session nobody closed stays unfinished after its
 * date, so the status alone is not enough (15-12-2026). With none ahead, the
 * last unfinished one, then the last that ran.
 *
 * `sessions[0]` was wrong for a package (23-11-2026): the dashboard kept
 * showing session 1, with a countdown stuck at zero, for the whole month
 * after that session finished.
 */
export function shownSession<T extends Occurrence>(
  sessions: T[],
  until: ShownUntil = 'day',
): T | undefined {
  const ordered = [...sessions].sort(byWhen);
  const open = ordered.filter((session) => !over(session));
  return open.find((session) => ahead(session, until)) ?? open.at(-1) ?? ordered.at(-1);
}

function rollUpStatus(sessions: ApiSession[]): BookingStatus {
  if (sessions.length === 0) return 'cancelled';

  // A package is "upcoming" while any occurrence still has life in it —
  // one completed session does not finish the booking.
  if (sessions.some((s) => !DONE.has(s.status) && !DEAD.has(s.status))) return 'upcoming';
  if (sessions.some((s) => DONE.has(s.status))) return 'completed';
  return 'cancelled';
}

/** `480` → `08:00 AM`. Minutes from midnight, as the slot engine stores them. */
function clock(minute: number): string {
  const hour24 = Math.floor(minute / 60);
  const minutes = String(minute % 60).padStart(2, '0');
  const suffix = hour24 < 12 ? 'AM' : 'PM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, '0')}:${minutes} ${suffix}`;
}

/** `Sneha Patil` → `SP`. The card shows initials when there is no photo. */
function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? '').join('') || '—';
}

const EMOJI: [RegExp, string][] = [
  [/yoga|pranayama|meditat/i, '🧘🏻‍♀️'],
  [/strength|power|gym|training/i, '🏋️'],
  [/online|virtual/i, '💻'],
  [/zumba|dance|cardio/i, '💃'],
  [/pilates|mobility|stretch/i, '🤸'],
];

const emojiFor = (service: string) =>
  EMOJI.find(([pattern]) => pattern.test(service))?.[1] ?? '🏃';

function toBooking(row: ApiBooking, until: ShownUntil): Booking {
  const shown = shownSession(row.sessions, until);
  const trainer = shown?.instructor?.name ?? 'Awaiting assignment';
  const service = row.service?.name ?? 'Session';
  const code = shown ? sessionCode(shown) : null;
  const status = rollUpStatus(row.sessions);
  const asks = status === 'upcoming' && row.afterBookingDue && row.service;

  // `sessionDate` is a date column; the API serialises it as an ISO instant,
  // so only the day part is taken. Never `new Date(...)` on it — that is the
  // off-by-one in the backend's calendar.ts note.
  const date = (shown?.sessionDate ?? row.createdAt).slice(0, 10);

  const minutes =
    shown && shown.toMinute > shown.fromMinute
      ? shown.toMinute - shown.fromMinute
      : (row.service?.durationMin ?? 60);

  return {
    id: row.code,
    bookingId: row.id,
    ...(row.service?.id ? { serviceId: row.service.id } : {}),
    ...(shown?.instructor?.id ? { instructorId: shown.instructor.id } : {}),
    trainer,
    initials: shown?.instructor ? initialsOf(trainer) : '–',
    service,
    date,
    time: shown ? clock(shown.fromMinute) : '—',
    ...(shown ? { fromMinute: shown.fromMinute, toMinute: shown.toMinute } : {}),
    ...(code ? { sessionCode: code } : {}),
    ...(asks ? { questionsHref: `${confirmedHref(row.id, asks.categoryId)}#health-questions` } : {}),
    duration: `${minutes} min`,
    location: row.address?.label ?? 'At your home',
    price: Number(row.payable),
    status,
    payment: row.paymentStatus === 'PAID' ? 'Paid' : row.paymentStatus === 'REFUNDED' ? 'Refunded' : 'Unpaid',
    emoji: emojiFor(service),
  };
}

export interface BookingsResult {
  bookings: Booking[];
  /** Set when the customer must sign in again, so the page can redirect. */
  unauthorised?: boolean;
  error?: string;
}

/** The customer's bookings. Needs a token — call from a client component. */
export async function getMyBookings(until: ShownUntil = 'day'): Promise<BookingsResult> {
  const token = tokenStore.access;
  if (!token) return { bookings: [], unauthorised: true };

  const result = await apiGetResult<ApiBooking[]>('/app/customer/bookings', { token });

  if (!result.ok) {
    return {
      bookings: [],
      unauthorised: result.error.status === 401,
      error: result.error.message,
    };
  }

  return { bookings: result.data.map((row) => toBooking(row, until)) };
}
