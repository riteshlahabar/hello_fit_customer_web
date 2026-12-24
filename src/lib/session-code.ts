// The two 4-digit codes the customer gives the trainer (client, 24-12-2026):
// the Start OTP before a session, then the End OTP once the trainer has
// started it. Never both at once.
//
// They are the API's `checkInOtp` and `checkOutOtp`, and the API sends only
// the one that is due. The same rule as the customer app's `SessionCodeCard`.
// No imports, so both pages and the smoke suite can use it.

export interface CodedSession {
  status: string;
  checkInOtp?: string | null;
  checkOutOtp?: string | null;
}

export interface SessionCode {
  label: 'Start OTP' | 'End OTP';
  /** When the customer reads it out: at the start, or at the end. */
  when: 'start' | 'end';
  code: string;
}

/** The code this session needs next, or null when it needs none. */
export function sessionCode(session: CodedSession): SessionCode | null {
  if (session.status === 'IN_PROGRESS') {
    return session.checkOutOtp
      ? { label: 'End OTP', when: 'end', code: session.checkOutOtp }
      : null;
  }

  const finished =
    session.status === 'COMPLETED' ||
    session.status.startsWith('CANCELLED_') ||
    session.status.startsWith('NO_SHOW_');

  return finished || !session.checkInOtp
    ? null
    : { label: 'Start OTP', when: 'start', code: session.checkInOtp };
}
