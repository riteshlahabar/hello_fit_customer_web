// The project timezone for the website: **Asia/Kolkata** (client, 02-12-2026).
//
// It matters more here than it looks. These modules run in two places — the
// Next.js server during SSR and the visitor's browser after hydration — and
// "local time" means a different thing in each. A page rendered on a UTC VPS
// would start its date strip on yesterday for the first five and a half hours
// of every Indian day, and nobody would see it on a laptop that is already
// set to IST.
//
// Mirrors `hello_fit_backend/src/common/dates/timezone.ts`: a fixed +05:30,
// because India has had no daylight saving since 1945, so a zone lookup buys
// nothing and only adds a dependency on the host's ICU data.
//
// What is *not* here: the time-of-day greeting. "Good Morning" should follow
// the clock of whoever is reading, not the clock in Pune — see `greeting.ts`.

export const IST_ZONE = 'Asia/Kolkata';

const IST_OFFSET_MS = 330 * 60_000;

/**
 * A `Date` whose UTC fields read as the IST wall clock. Read it with the
 * `getUTC*` family only — its `getTime()` is shifted and is not an instant.
 */
export function istWallClock(instant: Date): Date {
  return new Date(instant.getTime() + IST_OFFSET_MS);
}

/**
 * The real instant of an IST wall-clock time, the inverse of the above.
 * `minuteOfDay` counts from midnight and may run past it.
 */
export function instantFromIst(
  year: number,
  monthIndex: number,
  day: number,
  minuteOfDay = 0,
): Date {
  return new Date(Date.UTC(year, monthIndex, day) + minuteOfDay * 60_000 - IST_OFFSET_MS);
}

/** Today in India, as `YYYY-MM-DD` — the key every slot grid is keyed by. */
export function istToday(now: Date = new Date()): string {
  return istDateKey(now);
}

/** Any instant → the `YYYY-MM-DD` of the Indian day it falls on. */
export function istDateKey(instant: Date): string {
  const ist = istWallClock(instant);
  const month = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const day = String(ist.getUTCDate()).padStart(2, '0');

  return `${ist.getUTCFullYear()}-${month}-${day}`;
}
