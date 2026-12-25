import { ratingSummary } from '@/lib/reviews';
import type { MyReview } from '@/lib/reviews';
import { starString } from './stars';

/** The average and the star bars over the customer's own reviews. */
export function ReviewScorecard({ mine }: { mine: MyReview[] }) {
  const summary = ratingSummary(mine);

  return (
    <div className="scorecard">
      <div className="scorelabel">RATINGS YOU HAVE GIVEN</div>
      <div className="scoreline">
        <div className="score">{summary.total === 0 ? '—' : summary.average.toFixed(1)}</div>
        <div>
          <div className="stars">{starString(Math.round(summary.average))}</div>
          <div className="scoremeta">
            {summary.total === 0
              ? 'No reviews yet'
              : `Average rating · ${summary.total} review${summary.total === 1 ? '' : 's'}`}
          </div>
        </div>
      </div>
      <div className="bars">
        {summary.bars.map((bar) => (
          <div className="barrow" key={bar.star}>
            <span>{bar.star}★</span>
            <div className="bar"><span style={{ width: `${bar.percent}%` }}></span></div>
            <span>{bar.percent}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
