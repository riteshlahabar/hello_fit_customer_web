'use client';

// The write-a-review card: which session, the stars and the words.
//
// **One control the demo did not draw.** The API requires a score for every
// mandatory criterion (`punctuality` and `knowledge` are seeded mandatory), so
// a review with only an overall rating is refused with 400. Those rows are
// rendered with the design's own `.rating-input` control. The alternative was
// to copy the overall rating into each criterion, which would put scores the
// customer never gave into the provider's rating — worth flagging to the
// client, not worth faking.

import { useMemo, useState } from 'react';
import { submitReview } from '@/lib/reviews';
import type { Criterion, PendingSession } from '@/lib/reviews';
import { ddMmYyyy } from '@/lib/clock';
import { StarPicker } from './StarPicker';

export function ReviewForm({
  criteria,
  pending,
  ready,
  onSent,
}: {
  criteria: Criterion[];
  pending: PendingSession[];
  ready: boolean;
  /** Reads the page's data again once a review is saved. */
  onSent: () => Promise<void>;
}) {
  const [trainer, setTrainer] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [rating, setRating] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [headline, setHeadline] = useState('');
  const [body, setBody] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  /** Trainers the customer actually has an unreviewed session with. */
  const trainers = useMemo(
    () => Array.from(new Set(pending.map((p) => p.trainer))).sort(),
    [pending],
  );

  const sessions = useMemo(
    () => pending.filter((p) => !trainer || p.trainer === trainer),
    [pending, trainer],
  );

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!sessionId) return setNotice('Choose the session you are reviewing.');
    if (rating === 0) return setNotice('Select 1–5 stars.');

    setSending(true);
    const result = await submitReview({ sessionId, overallRating: rating, headline, body, criteria: scores });
    setSending(false);

    setNotice(result.message ?? null);

    if (result.ok) {
      setSessionId('');
      setTrainer('');
      setRating(0);
      setScores({});
      setHeadline('');
      setBody('');
      await onSent();
    }
  }

  return (
    <div className="writecard" id="writeCard">
      <h2>How was your session?</h2>
      <p>Tell us what worked well and what could be better. Only sessions you have completed can be reviewed.</p>

      {ready && pending.length === 0 ? (
        <p style={{ color: 'var(--muted)' }}>
          You have no sessions waiting for a review. Once a session is completed it will appear here.
        </p>
      ) : (
        <form className="writeform" id="reviewForm" onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="trainerSelect">Trainer</label>
            <select
              id="trainerSelect"
              value={trainer}
              onChange={(e) => { setTrainer(e.target.value); setSessionId(''); }}
            >
              <option value="">All trainers</option>
              {trainers.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="sessionSelect">Session</label>
            <select id="sessionSelect" required={true} value={sessionId} onChange={(e) => setSessionId(e.target.value)}>
              <option value="">Choose session</option>
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.service} · {ddMmYyyy(s.sessionDate)}
                </option>
              ))}
            </select>
          </div>

          <div className="field full">
            <label>Your rating</label>
            <StarPicker value={rating} onPick={setRating} label="Choose a rating" />
            <span className="rating-help" id="ratingHelp">
              {rating === 0 ? 'Select 1–5 stars' : `${rating} of 5`}
            </span>
          </div>

          {criteria.map((criterion) => (
            <div className="field full" key={criterion.slug}>
              <label>{criterion.name}{criterion.isMandatory ? ' *' : ''}</label>
              <StarPicker
                value={scores[criterion.slug] ?? 0}
                onPick={(n) => setScores((current) => ({ ...current, [criterion.slug]: n }))}
                label={criterion.name}
              />
            </div>
          ))}

          <div className="field full">
            <label htmlFor="reviewTitle">Review headline</label>
            <input id="reviewTitle" maxLength={70} placeholder="e.g. A wonderful, motivating session"
              value={headline} onChange={(e) => setHeadline(e.target.value)} />
          </div>
          <div className="field full">
            <label htmlFor="reviewText">Your review</label>
            <textarea id="reviewText" maxLength={700} required={true}
              placeholder="Share details about the trainer, session, communication or progress..."
              value={body} onChange={(e) => setBody(e.target.value)}></textarea>
          </div>
          <div className="submitrow">
            <small>{notice ?? 'By submitting, you confirm this reflects your genuine experience.'}</small>
            <button className="btn primary" type="submit" disabled={sending}>
              {sending ? 'Submitting…' : 'Submit review →'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
