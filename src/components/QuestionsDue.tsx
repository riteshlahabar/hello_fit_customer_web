import Link from 'next/link';

/** On a booking card until its health questions are answered (client, 22-12-2026). */
export function QuestionsDue({ href }: { href?: string }) {
  if (!href) return null;

  return (
    <div className="questions-due">
      <div>
        <strong>Complete your questions</strong>
        <span>Your answers help your trainer prepare for your session.</span>
      </div>
      <Link className="btn btn-primary" href={href}>
        Answer now
      </Link>
    </div>
  );
}
