// The heading over the next session, and its badge. The badge used to be a
// fixed "● Confirmed", even with nothing booked; it is now the session's own
// status, and absent while there is no session (client, 24-12-2026).

import { STATUS_WORDS } from '@/lib/session-status';

/** Still waiting on something, so amber rather than green. */
const WAITING = new Set(['PENDING_PAYMENT', 'REASSIGNMENT_NEEDED', 'RESCHEDULE_REQUESTED']);

export function NextSessionHead({ status }: { status?: string }) {
  return (
    <div className="section-head">
      <div>
        <h2>Your next session</h2>
        <p>You&apos;re one session closer to your goals.</p>
      </div>
      {status ? (
        <span className={`status ${WAITING.has(status) ? 'pending' : 'confirmed'}`}>
          {`● ${STATUS_WORDS[status] ?? status}`}
        </span>
      ) : null}
    </div>
  );
}
