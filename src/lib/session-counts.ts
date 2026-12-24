// How many of a booking's sessions are left, done and lost (client,
// 24-12-2026). The same rule as the API's `booking/session-counts.ts`, worked
// out here because the customer's list sends every session and no counts. No
// imports, so the unit tests load it as it is.

/** Cancelled by anyone, or missed by either side. */
const LOST = new Set([
  'CANCELLED_BY_CUSTOMER',
  'CANCELLED_BY_TEACHER',
  'CANCELLED_BY_ADMIN',
  'NO_SHOW_CUSTOMER',
  'NO_SHOW_TEACHER',
]);

export interface SessionCounts {
  /** Every session not completed, cancelled or missed. */
  pending: number;
  completed: number;
  /** Cancelled or missed. */
  cancelled: number;
  /** Always `pending + completed + cancelled`. */
  total: number;
}

/** Whether a session is still to be delivered. */
export const isSessionLeft = (status: string): boolean =>
  status !== 'COMPLETED' && !LOST.has(status);

export function countSessions(sessions: ReadonlyArray<{ status: string }>): SessionCounts {
  const total = sessions.length;
  const pending = sessions.filter((s) => isSessionLeft(s.status)).length;
  const completed = sessions.filter((s) => s.status === 'COMPLETED').length;

  return { pending, completed, cancelled: total - pending - completed, total };
}

/** The two dashboard tiles: sessions over every booking, not bookings. */
export function sumSessions(bookings: ReadonlyArray<{ sessionCounts?: SessionCounts }>) {
  return bookings.reduce(
    (sum, { sessionCounts }) => ({
      total: sum.total + (sessionCounts?.total ?? 0),
      completed: sum.completed + (sessionCounts?.completed ?? 0),
    }),
    { total: 0, completed: 0 },
  );
}
