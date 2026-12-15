// The session code on Session Details, as four boxed digits — the shape the
// trainer types it into. A package has one code per session, so each says
// which day it belongs to.

import type { BookingDetail } from '@/lib/booking';
import { clockOf, ddMmYyyy } from '@/lib/clock';
import { sessionCode } from '@/lib/session-code';

export function SessionCodes({ sessions }: { sessions: BookingDetail['sessions'] }) {
  const live = sessions.flatMap((session) => {
    const code = sessionCode(session);
    return code ? [{ session, code }] : [];
  });

  if (live.length === 0) return null;

  return (
    <section className="panel session-codes">
      <h2>{live.length > 1 ? 'Session codes' : 'Session code'}</h2>
      <div className="panel-sub">Give this code to your trainer at the end of the session.</div>

      {live.map(({ session, code }) => (
        <div className="session-code" key={session.id}>
          <div className="code-digits" role="img" aria-label={`Session code ${code.split('').join(' ')}`}>
            {code.split('').map((digit, index) => (
              <span key={index}>{digit}</span>
            ))}
          </div>
          {sessions.length > 1 ? (
            <small>
              {`${ddMmYyyy(session.sessionDate.slice(0, 10))} · ${clockOf(session.fromMinute)} – ${clockOf(session.toMinute)}`}
            </small>
          ) : null}
        </div>
      ))}
    </section>
  );
}
