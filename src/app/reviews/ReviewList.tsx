'use client';

// The customer's own reviews, with the trainer, rating and order filters.
//
// The card classes (`.review`, `.reviewhead`, `.reviewstars`, …) are the
// client's own stylesheet — the demo left `#reviews` empty for its script to
// fill, so the cards are built from the classes the design already defines.

import { useMemo, useState } from 'react';
import type { MyReview } from '@/lib/reviews';
import { ddMmYyyy } from '@/lib/clock';
import { starString } from './stars';

const initialsOf = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || '—';

export function ReviewList({ mine, ready, error }: { mine: MyReview[]; ready: boolean; error: string | null }) {
  const [trainerFilter, setTrainerFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [sort, setSort] = useState('newest');

  const shown = useMemo(() => {
    const rows = mine.filter(
      (r) =>
        (trainerFilter === 'all' || r.trainer === trainerFilter) &&
        (ratingFilter === 'all' || r.rating === Number(ratingFilter)),
    );

    if (sort === 'highest') return [...rows].sort((a, b) => b.rating - a.rating);
    if (sort === 'lowest') return [...rows].sort((a, b) => a.rating - b.rating);
    return rows; // The API returns newest first.
  }, [mine, trainerFilter, ratingFilter, sort]);

  return (
    <section>
      <div className="toolbar">
        <h2>Your reviews</h2>
        <div className="filters">
          <select aria-label="Filter reviews by trainer" value={trainerFilter} onChange={(e) => setTrainerFilter(e.target.value)}>
            <option value="all">All trainers</option>
            {Array.from(new Set(mine.map((r) => r.trainer))).sort().map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          <select aria-label="Filter by rating" value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)}>
            <option value="all">All ratings</option>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n === 1 ? '' : 's'}</option>)}
          </select>
          <select aria-label="Sort reviews" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="highest">Highest rated</option>
            <option value="lowest">Lowest rated</option>
          </select>
        </div>
      </div>

      <div className="reviews" id="reviews">
        {shown.map((review) => (
          <article className="review" key={review.id}>
            <div className="reviewhead">
              <div className="reviewavatar">{initialsOf(review.trainer)}</div>
              <div className="reviewwho">
                <strong>{review.trainer}</strong>
                <small>{review.service} · {review.date ? ddMmYyyy(review.date) : 'Session'}</small>
              </div>
            </div>
            <div className="reviewstars">{starString(review.rating)}</div>
            {review.headline && <div className="reviewtitle">{review.headline}</div>}
            <p className="reviewtext">{review.body}</p>
            {review.reply && (
              <p className="reviewtext" style={{ marginTop: '10px' }}>
                <strong>Trainer replied:</strong> {review.reply}
              </p>
            )}
            <div className="reviewfoot">
              <span>{review.published ? 'Published' : 'Awaiting publication'}</span>
              <span>{review.state}</span>
            </div>
          </article>
        ))}
      </div>

      {!ready && !error && <div className="empty">Loading your reviews…</div>}
      {error && <div className="empty">{error}</div>}
      {ready && !error && shown.length === 0 && (
        <div className="empty" id="empty">
          {mine.length === 0
            ? 'You have not written a review yet.'
            : 'No reviews match these filters. Try another option.'}
        </div>
      )}
    </section>
  );
}
