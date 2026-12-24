// "Pending 4 · Completed 2 · Total 6" and a thin bar, for a booking with more
// than one session (client, 24-12-2026). A booking with one session draws
// nothing here and looks as it always did.

import type { SessionCounts } from '@/lib/session-counts';

export function SessionCountLabels({ counts }: { counts?: SessionCounts }) {
  if (!counts || counts.total <= 1) return null;

  const { pending, completed, cancelled, total } = counts;

  return (
    <div className="session-counts">
      <div className="count-labels">
        {pending > 0 ? (
          <>
            <span className="status pending">{`Pending ${pending}`}</span>
            <span className="status confirmed">{`Completed ${completed}`}</span>
          </>
        ) : completed > 0 ? (
          <span className="status confirmed">Completed</span>
        ) : null}
        {cancelled > 0 ? (
          <span className="status cancelled">{`Cancelled ${cancelled}`}</span>
        ) : null}
        <span className="status total">{`Total ${total}`}</span>
      </div>
      <div
        className="progress"
        role="progressbar"
        aria-label="Sessions completed"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={completed}
      >
        <span style={{ width: `${(completed / total) * 100}%` }}></span>
      </div>
    </div>
  );
}
