// The Start OTP or End OTP on Session Details, as four boxed digits — the
// shape the trainer types it into. A package has one per session, so each
// says which day it belongs to.

import type { BookingDetail } from '@/lib/booking';
import { clockOf, ddMmYyyy } from '@/lib/clock';
import { sessionCode } from '@/lib/session-code';

export function SessionCodes({ sessions }: { sessions: BookingDetail['sessions'] }) {
  const live = sessions.flatMap((session) => {
    const due = sessionCode(session);
    return due ? [{ session, ...due }] : [];
  });

  if (live.length === 0) return null;

  const many = live.length > 1;

  return (
    <section className="panel session-codes">
      <h2>{many ? 'Session OTPs' : live[0].label}</h2>
      <div className="panel-sub">
        {many
          ? 'Give each OTP to your trainer when that session starts or ends.'
          : `Give this OTP to your trainer at the ${live[0].when} of the session.`}
      </div>

      {live.map(({ session, label, code }) => (
        <div className="session-code" key={session.id}>
          <div className="code-digits" role="img" aria-label={`${label} ${code.split('').join(' ')}`}>
            {code.split('').map((digit, index) => (
              <span key={index}>{digit}</span>
            ))}
          </div>
          {sessions.length > 1 ? (
            <small>
              {`${many ? `${label} · ` : ''}${ddMmYyyy(session.sessionDate.slice(0, 10))} · ${clockOf(session.fromMinute)} – ${clockOf(session.toMinute)}`}
            </small>
          ) : null}
        </div>
      ))}
    </section>
  );
}
