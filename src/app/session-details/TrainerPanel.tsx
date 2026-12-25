import type { BookingDetail } from '@/lib/booking';

const initialsOf = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || '—';

/** Who is coming, or that nobody is assigned yet. */
export function TrainerPanel({
  trainer,
}: {
  trainer: BookingDetail['sessions'][number]['instructor'] | undefined;
}) {
  return (
    <section className="panel">
      <div className="panel-head">
        <div><h2>Your trainer</h2><div className="panel-sub">Session guidance</div></div>
      </div>
      {trainer ? (
        <div className="trainer">
          <div className="trainer-avatar">{initialsOf(trainer.name)}</div>
          <div>
            <strong>{trainer.name}</strong>
            <span>{trainer.ratingAvg ? `★ ${Number(trainer.ratingAvg).toFixed(1)}` : 'Fitness trainer'}</span>
          </div>
        </div>
      ) : (
        <p style={{ fontSize: '11px', color: 'var(--muted)', margin: 0 }}>
          A trainer is being assigned. You will be told who is coming before the session.
        </p>
      )}
      <p style={{ fontSize: '10px', lineHeight: '1.8', color: 'var(--muted)', margin: '14px 0 0' }}>
        Anything your trainer should know in advance can go in the note on your profile.
      </p>
    </section>
  );
}
