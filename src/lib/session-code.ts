// The 4-digit code the customer gives the trainer at the end of a session
// (client, 15-12-2026: show it on the website as the app does). The trainer's
// app asks for it, and nothing else completes the session there.
//
// It is the API's `checkInOtp`, made with the booking. The same rule as the
// customer app's `SessionCodeCard`: shown only while the session is still to
// be completed. No imports, so both pages and the smoke suite can use it.

export interface CodedSession {
  status: string;
  checkInOtp?: string | null;
}

/** The session's code, or null when it has none or no longer needs one. */
export function sessionCode(session: CodedSession): string | null {
  const finished =
    session.status === 'COMPLETED' ||
    session.status.startsWith('CANCELLED_') ||
    session.status.startsWith('NO_SHOW_');

  return finished ? null : session.checkInOtp || null;
}
